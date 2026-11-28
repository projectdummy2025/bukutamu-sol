// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract BukuTamu {
    string public namaTerakhir;
    string public pesanTerakhir;
    uint256 public totalTamu;

    constructor() {
        namaTerakhir = "Pemateri";
        pesanTerakhir = "Selamat datang di Smart Contract pertama!";
    }

    function isiBukuTamu(string memory _nama, string memory _pesan) public {
        namaTerakhir = _nama;
        pesanTerakhir = _pesan;
        totalTamu += 1;
    }
}
