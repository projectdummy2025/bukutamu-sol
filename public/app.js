const NETWORKS = {
  sepolia: {
    chainId: "0xaa36a7", // 11155111
    name: "Ethereum Sepolia",
    rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
    explorer: "https://sepolia.etherscan.io"
  },
  baseSepolia: {
    chainId: "0x14a34", // 84532
    name: "Base Sepolia",
    rpcUrl: "https://sepolia.base.org",
    explorer: "https://sepolia.basescan.org"
  }
};

let contractAbi = [];
let provider;
let signer;
let userAddress;

function getActiveNetwork() {
  const key = document.getElementById("networkSelect")?.value || "sepolia";
  return NETWORKS[key];
}

window.addEventListener("load", async () => {
  if (window.location.protocol === "file:") {
    setStatus(
      "err",
      "Jangan buka file HTML langsung (file://)! Jalankan <code>npm run dev</code> lalu buka <code>http://localhost:3000</code> agar MetaMask tidak error."
    );
    return;
  }
  await initApp();
});

async function initApp() {
  try {
    const [abiRes, cfgRes] = await Promise.all([
      fetch("/abi.json"),
      fetch("/config")
    ]);
    contractAbi = await abiRes.json();
    const cfg = await cfgRes.json();

    if (cfg.sepoliaRpc) NETWORKS.sepolia.rpcUrl = cfg.sepoliaRpc;
    if (cfg.baseSepoliaRpc) NETWORKS.baseSepolia.rpcUrl = cfg.baseSepoliaRpc;

    const saved = localStorage.getItem("bukutamu_address") || cfg.contractAddress || "";
    if (saved) {
      document.getElementById("contractInput").value = saved;
      loadContractData();
    }
  } catch (err) {
    setStatus("err", "Gagal memuat konfigurasi aplikasi: " + err.message);
  }
}

function setStatus(type, html) {
  const box = document.getElementById("statusBox");
  box.className = "status " + type;
  box.innerHTML = html;
}

function clearStatus() {
  const box = document.getElementById("statusBox");
  box.className = "status";
  box.innerHTML = "";
}

async function onNetworkChange() {
  if (window.ethereum && signer) {
    try {
      await ensureTargetNetwork();
      provider = new ethers.BrowserProvider(window.ethereum);
      signer = await provider.getSigner();
    } catch (err) {
      setStatus("err", "Gagal ganti jaringan: " + (err.message || err));
      return;
    }
  }
  loadContractData();
}

async function ensureTargetNetwork() {
  const net = getActiveNetwork();
  const currentChain = await window.ethereum.request({ method: "eth_chainId" });
  if (currentChain !== net.chainId) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: net.chainId }]
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: net.chainId,
            chainName: net.name,
            nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
            rpcUrls: [net.rpcUrl],
            blockExplorerUrls: [net.explorer]
          }]
        });
      } else {
        throw err;
      }
    }
  }
}

async function connectWallet() {
  if (!window.ethereum) {
    alert("MetaMask belum terpasang! Silakan install ekstensi MetaMask di browser.");
    return;
  }
  try {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    await ensureTargetNetwork();

    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    userAddress = await signer.getAddress();

    const shortAddr = userAddress.slice(0, 6) + "..." + userAddress.slice(-4);
    const badge = document.getElementById("walletBadge");
    badge.textContent = shortAddr;
    badge.className = "badge";
    document.getElementById("connectBtn").textContent = "Terhubung: " + shortAddr;

    loadContractData();
  } catch (err) {
    setStatus("err", "Gagal menghubungkan MetaMask: " + (err.message || err));
  }
}

async function loadContractData() {
  const addr = document.getElementById("contractInput").value.trim();
  if (!addr) return;
  if (!ethers.isAddress(addr)) {
    setStatus("err", "Format Contract Address tidak valid (harus diawali 0x...).");
    return;
  }
  if (contractAbi.length === 0) return;

  localStorage.setItem("bukutamu_address", addr);
  clearStatus();

  const net = getActiveNetwork();
  try {
    const readProvider = provider || new ethers.JsonRpcProvider(net.rpcUrl);
    const code = await readProvider.getCode(addr);
    if (code === "0x") {
      setStatus(
        "err",
        `Tidak ditemukan smart contract di alamat ini pada jaringan <strong>${net.name}</strong>. Cek pilihan jaringan di pojok kiri atas.`
      );
      return;
    }

    const contract = new ethers.Contract(addr, contractAbi, readProvider);
    const [total, nama, pesan] = await Promise.all([
      contract.totalTamu(),
      contract.namaTerakhir(),
      contract.pesanTerakhir()
    ]);

    document.getElementById("totalTamuText").textContent = total.toString();
    document.getElementById("namaTerakhirText").textContent = nama;
    document.getElementById("pesanTerakhirText").textContent = pesan;
  } catch (err) {
    setStatus("err", "Gagal membaca kontrak: " + (err.shortMessage || err.message || err));
  }
}

async function kirimPesan() {
  const addr = document.getElementById("contractInput").value.trim();
  const nama = document.getElementById("namaInput").value.trim();
  const pesan = document.getElementById("pesanInput").value.trim();

  if (!ethers.isAddress(addr)) {
    setStatus("err", "Masukkan Contract Address yang valid terlebih dahulu!");
    return;
  }
  if (!nama || !pesan) {
    setStatus("err", "Nama dan pesan tidak boleh kosong!");
    return;
  }
  if (!signer) {
    await connectWallet();
    if (!signer) return;
  }

  const net = getActiveNetwork();
  const btn = document.getElementById("submitBtn");
  try {
    btn.disabled = true;
    setStatus("info", "Silakan konfirmasi transaksi di pop-up MetaMask...");

    await ensureTargetNetwork();
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();

    const contract = new ethers.Contract(addr, contractAbi, signer);
    const tx = await contract.isiBukuTamu(nama, pesan);

    setStatus("info", "Transaksi dikirim! Menunggu konfirmasi blockchain...");
    await tx.wait();

    setStatus(
      "ok",
      `Berhasil! <a href="${net.explorer}/tx/${tx.hash}" target="_blank">Lihat transaksi di Explorer</a>`
    );

    document.getElementById("namaInput").value = "";
    document.getElementById("pesanInput").value = "";
    await loadContractData();
  } catch (err) {
    setStatus("err", "Transaksi dibatalkan atau gagal: " + (err.shortMessage || err.message));
  } finally {
    btn.disabled = false;
  }
}
