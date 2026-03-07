// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GameToken
 * @notice ERC-20 token for the GameFi platform
 * @dev Mintable token that can be used for entry fees and rewards
 */
contract GameToken is ERC20, Ownable {
	constructor(address initialOwner) ERC20("GameFi Token", "GFT") Ownable(initialOwner) {
		// Initial supply: 1,000,000 tokens
		_mint(initialOwner, 1_000_000 * 10**decimals());
	}

	/**
	 * @notice Mint tokens to a specific address (only owner)
	 * @param to Address to mint tokens to
	 * @param amount Amount of tokens to mint
	 */
	function mint(address to, uint256 amount) external onlyOwner {
		_mint(to, amount);
	}

	// Address of the game contract that can mint rewards
	address public gameContract;

	/**
	 * @notice Set the game contract address (only owner)
	 * @param _gameContract Address of the game contract
	 */
	function setGameContract(address _gameContract) external onlyOwner {
		gameContract = _gameContract;
	}

	/**
	 * @notice Mint tokens for rewards (can be called by game contract)
	 * @param to Address to mint tokens to
	 * @param amount Amount of tokens to mint
	 */
	function mintReward(address to, uint256 amount) external {
		require(msg.sender == gameContract || msg.sender == owner(), "Not authorized to mint rewards");
		_mint(to, amount);
	}
}

