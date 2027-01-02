"""
Payment System
level: hard
group: Money & bookings
tags: stripe, ledger, idempotency, double-entry
lessons: system-design-payment-system, idempotency, database-transactions, saga-pattern
related: ticket-booking, online-auction, stock-exchange
task: Take money from a buyer and pass it on to a seller. Every cent must be accounted for, even if something crashes at any point.
idea: Give every payment a key that stays the same when it is repeated. Write down each movement of money twice, as a minus here and a plus there, so that everything always adds up to zero.
eli5: If you hand over a note with "payment no. 7" and nobody answers, you hand it over again. The cashier sees that number 7 is already done and doesn't take your money twice.
time: 1 to 2 s, mostly the bank
space: 1 KB per payment, kept for 10 years
must: Charge, refund, pay out | See the status at any time | Show every movement
should: Never charge twice | Never lose money | Better slow than wrong
math: Payments | 10 M a day ÷ 86,400 seconds | ≈ 120/s
math: Peak | 120/s × 10 | 1,200/s
math: Entries | 10 M × 4 entries × 250 bytes | 10 GB a day
api: POST /payments { amount, currency, card } + Idempotency-Key | The same key always gives the same answer
api: POST /payments/{id}/refund | A new movement in the other direction
api: POST /webhooks/bank | The bank reports what came of it. May arrive twice or in the wrong order
store: payments | id, key (unique), amount, currency, status | The unique key prevents a second payment
store: entries | payment, account, amount, time | Only added, never changed. The sum for each payment is zero
deep: The same payment twice | The network breaks after the buyer presses "pay". The app tries again with the same key. The database allows each key once, so the second attempt returns the first answer.
deep: Keeping the books | 100 € from the buyer: buyer -100, seller +97, fee +3. The sum is zero. If it ever isn't, something is wrong, and you know which payment it was.
deep: We don't know what happened | The bank doesn't answer. Neither "paid" nor "failed" is true, so the status is "unknown". Ask the bank with the same key until it is clear. Never guess.
deep: Checking every night | The bank sends a list of all movements. Compare it with your own entries line by line. Differences go to a person.
choice: Amounts | Whole cents | Decimal numbers | 0.1 + 0.2 is not exactly 0.3 in a computer
choice: Database | SQL with transactions | Fast store without them | All entries of a payment must be written together or not at all
choice: Corrections | A new entry | Changing the old one | What happened stays visible, for you and for the auditor
ask: The bank has charged, and then your server crashes. | The payment was stored as "sending" beforehand. After the restart a job asks the bank about all payments in this state.
ask: How do you store card numbers? | You don't. The card form belongs to the provider and gives you a token. So your servers never see the number.
ask: How do you pay a seller with thousands of sales a second? | Don't update one balance row each time. Add entries, and work out the balance regularly from the last known one plus what is new.
spot: Money, points, stock: things that must add up | An outside service whose answer can get lost | Everything must be traceable later
trap: Trying again without a key | Setting a payment to "failed" after a timeout | Storing amounts as floating-point numbers
hint: Before doing anything, check whether this key has been seen. | The seller gets the amount minus the fee. The entries of one payment must add up to zero.
prompt: Charge exactly once and keep the books. Fill in the blanks so every test passes.
node: user:Buyer@0,1.3
node: server:Payments@1.4,1.3
node: key:Keys@1.4,0
node: landmark:Bank@2.8,0.3
node: scroll-text:Ledger@2.8,2.3
node: clipboard-check:Nightly check@1.4,2.8
step: 0>1=pay_100_€,_key_K7 1>2=K7_new? 2~1=yes +2 :: The app sends the payment with a key. The server has never seen it and notes it.
step: 1>3=charge_100_€ 3~1=ok :: Then it asks the bank to take the money.
step: 1>4=-100_+97_+3 +4 :: Every movement is written down: -100 buyer, +97 seller, +3 fee. Together they make zero.
step: 1!0=connection_lost -0 :: The answer never reaches the buyer. Was it paid or not?
step: 0>1=pay_100_€,_key_K7 1>2=K7_new? 2~1=no,_done 1~0=paid +0 :: The app simply tries again with the same key. The server knows it and returns the old answer. Nobody pays twice.
step: 3>5=list_of_today 4>5=our_entries +5 :: At night the bank's list is compared with the ledger. Every difference is looked into.
"""
class Payments:
    def __init__(self):
        self.answers, self.ledger = {}, []

    def pay(self, key, buyer, seller, cents, fee_percent=3):
        if key in self.answers:  #_ key in self.answers
            return self.answers[key]
        fee = cents * fee_percent // 100
        self.ledger += [
            (buyer, -cents),
            (seller, cents - fee),  #_ cents - fee
            ("fees", fee),
        ]
        self.answers[key] = f"payment {len(self.answers) + 1}"
        return self.answers[key]

    def balance(self, account):
        return sum(cents for who, cents in self.ledger if who == account)  #_ who == account
# test: p = Payments(); [p.pay("K7", "ana", "shop", 10000), p.pay("K7", "ana", "shop", 10000)] == ["payment 1", "payment 1"]
# test: p = Payments(); p.pay("K7", "ana", "shop", 10000); p.pay("K7", "ana", "shop", 10000); p.balance("ana") == -10000
# test: p = Payments(); p.pay("K1", "ana", "shop", 999); [p.balance(x) for x in ("ana", "shop", "fees")] == [-999, 970, 29]
# test: p = Payments(); p.pay("K1", "a", "s", 1234); p.pay("K2", "b", "s", 77); sum(c for _, c in p.ledger) == 0
