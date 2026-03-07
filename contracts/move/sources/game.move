module gamefi::game {
    use sui::coin::{Self, Coin, TreasuryCap};
    use sui::balance::{Self, Balance};
    use sui::transfer;
    use sui::tx_context::{Self as tx_context, TxContext};
    use sui::table::{Self, Table};
    use sui::object::{Self, UID};
    use gamefi::game_token::{Self, GAME_TOKEN};
    use std::vector;

    /// Match participation record
    struct MatchParticipation has key, store {
        id: UID,
        match_id: u64,
        player: address,
        entry_fee: u64,
        has_claimed: bool,
    }

    /// Game state
    struct GameState has key {
        id: UID,
        matches: Table<u64, Table<address, bool>>, // match_id -> player -> has_joined
        match_participants: Table<u64, vector<address>>, // match_id -> participants
        treasury: Balance<GAME_TOKEN>, // Store entry fees
    }

    /// Initialize game
    fun init(ctx: &mut TxContext) {
        let game_state = GameState {
            id: object::new(ctx),
            matches: table::new(ctx),
            match_participants: table::new(ctx),
            treasury: balance::zero<GAME_TOKEN>(),
        };
        transfer::share_object(game_state);
    }

    /// Join a match by paying entry fee
    public entry fun join_match(
        game_state: &mut GameState,
        payment: Coin<GAME_TOKEN>,
        match_id: u64,
        entry_fee: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let payment_amount = coin::value(&payment);
        
        assert!(payment_amount == entry_fee, 0); // Entry fee must match
        
        // Check if player already joined
        if (!table::contains(&game_state.matches, match_id)) {
            table::add(&mut game_state.matches, match_id, table::new(ctx));
            table::add(&mut game_state.match_participants, match_id, vector::empty());
        };
        
        let match_table = table::borrow_mut(&mut game_state.matches, match_id);
        if (table::contains(match_table, sender)) {
            abort 1 // Already joined
        };
        
        // Record participation
        table::add(match_table, sender, true);
        let participants = table::borrow_mut(&mut game_state.match_participants, match_id);
        vector::push_back(participants, sender);
        
        // Take the payment and add to treasury
        let payment_balance = coin::into_balance(payment);
        balance::join(&mut game_state.treasury, payment_balance);
    }

    /// Claim reward for participating in a match
    public entry fun claim_reward(
        game_state: &GameState,
        treasury_cap: &mut TreasuryCap<GAME_TOKEN>,
        match_id: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        
        // Check if player joined the match
        assert!(table::contains(&game_state.matches, match_id), 0);
        let match_table = table::borrow(&game_state.matches, match_id);
        assert!(table::contains(match_table, sender), 1); // Not a participant
        
        // For MVP: mint fixed reward of 100 tokens
        let reward_amount = 100000000000; // 100 tokens with 9 decimals
        game_token::mint_reward(treasury_cap, sender, reward_amount, ctx);
    }

    /// Check if user has joined a match
    public fun has_joined_match(game_state: &GameState, match_id: u64, player: address): bool {
        if (!table::contains(&game_state.matches, match_id)) {
            return false
        };
        let match_table = table::borrow(&game_state.matches, match_id);
        if (!table::contains(match_table, player)) {
            return false
        };
        *table::borrow(match_table, player)
    }
}

