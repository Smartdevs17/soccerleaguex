// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PlayerNFT
 * @notice ERC-721 NFT for player cards
 * @dev Each NFT represents a player card with metadata
 */
contract PlayerNFT is ERC721URIStorage, Ownable {
	uint256 private _tokenIdCounter;

	// Player metadata
	struct PlayerData {
		string name;
		string position;
		uint256 level;
	}

	mapping(uint256 => PlayerData) public players;

	event PlayerMinted(
		address indexed to,
		uint256 indexed tokenId,
		string name,
		string position
	);

	constructor(address initialOwner) ERC721("GameFi Player", "GFP") Ownable(initialOwner) {}

	/**
	 * @notice Mint a new player NFT
	 * @param to Address to mint the NFT to
	 * @param name Player name
	 * @param position Player position (e.g., "Forward", "Midfielder", "Defender")
	 * @param tokenURI URI for the NFT metadata
	 * @return tokenId The ID of the newly minted token
	 */
	function mintPlayer(
		address to,
		string memory name,
		string memory position,
		string memory tokenURI
	) external returns (uint256) {
		_tokenIdCounter++;
		uint256 tokenId = _tokenIdCounter;

		_safeMint(to, tokenId);
		_setTokenURI(tokenId, tokenURI);

		players[tokenId] = PlayerData({
			name: name,
			position: position,
			level: 1
		});

		emit PlayerMinted(to, tokenId, name, position);

		return tokenId;
	}

	/**
	 * @notice Get the total number of NFTs minted
	 * @return The current token count
	 */
	function totalSupply() external view returns (uint256) {
		return _tokenIdCounter;
	}

	/**
	 * @notice Get the number of NFTs owned by an address
	 * @param owner Address to check
	 * @return The number of NFTs owned
	 */
	function getBalanceOf(address owner) public view returns (uint256) {
		return balanceOf(owner);
	}
}

