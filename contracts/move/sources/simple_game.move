module gamefi::simple_game {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};

    /// Simple game state for testing
    struct SimpleGame has key {
        id: UID,
        match_count: u64,
    }

    /// Initialize simple game
    fun init(ctx: &mut TxContext) {
        let game = SimpleGame {
            id: object::new(ctx),
            match_count: 0,
        };
        transfer::share_object(game);
    }

    /// Join a match (simple test function)
    public entry fun join_match(game: &mut SimpleGame) {
        game.match_count = game.match_count + 1;
    }

    /// Get match count
    public fun get_match_count(game: &SimpleGame): u64 {
        game.match_count
    }
}

