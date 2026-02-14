;; Voteflux - Quadratic Voting DAO
;; Votes cost the square of the number of votes (1 vote = 1 token, 2 votes = 4 tokens, 3 votes = 9 tokens)

(define-constant err-not-found (err u100))
(define-constant err-insufficient-funds (err u101))
(define-constant err-proposal-ended (err u102))

(define-data-var proposal-count uint u0)

(define-map proposals
    uint ;; Proposal ID
    {
        title: (string-utf8 50),
        votes-for: uint,
        votes-against: uint,
        end-block: uint,
        proposer: principal
    }
)

(define-public (create-proposal (title (string-utf8 50)) (duration uint))
    (let
        (
            (id (var-get proposal-count))
            (end-block (+ block-height duration))
        )
        (map-set proposals id {
            title: title,
            votes-for: u0,
            votes-against: u0,
            end-block: end-block,
            proposer: tx-sender
        })
        (var-set proposal-count (+ id u1))
        (ok id)
    )
)

(define-public (vote (proposal-id uint) (vote-count uint) (support bool))
    (let
        (
            (proposal (unwrap! (map-get? proposals proposal-id) err-not-found))
            (cost (* vote-count vote-count)) ;; Quadratic Cost: votes^2
        )
        (asserts! (< block-height (get end-block proposal)) err-proposal-ended)
        
        ;; In a real app, transfer tokens here:
        ;; (try! (stx-transfer? cost tx-sender (as-contract tx-sender)))

        (map-set proposals proposal-id (merge proposal {
            votes-for: (if support (+ (get votes-for proposal) vote-count) (get votes-for proposal)),
            votes-against: (if (not support) (+ (get votes-against proposal) vote-count) (get votes-against proposal))
        }))
        
        (ok cost)
    )
)

(define-read-only (get-proposal (id uint))
    (map-get? proposals id)
)
