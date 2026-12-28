# AI-generated test cases: property-service

- **Suggested by:** Claude (AI), on 28 December 2026
- **Checked by:** the developer, who decided what to fix
- **Tests and code:** written by Claude after the decision

Every case was first tried on the test database to see what really happened.

| #   | Test case                    | Before          | AI's advice on the test | Developer's decision | Result                                       |
| --- | ---------------------------- | --------------- | ----------------------- | -------------------- | -------------------------------------------- |
| 1   | Expired login token          | Refused         | Accept                  | Not decided yet      |                                              |
| 2   | Title of 10,000 letters      | Saved           | Accept                  | **Fix it**           | At most 100 letters                          |
| 3   | Price with 300 zeros         | Saved           | Accept                  | **Fix it**           | At most 1,000 crore rupees                   |
| 4   | 51 properties, only 50 shown | Worked          | Accept                  | Not decided yet      |                                              |
| 5   | City written in Malayalam    | Worked          | Accept                  | Not decided yet      |                                              |
| 6   | Same property added twice    | Both were saved | Reject                  | **Fix it**           | The same owner cannot add the same one twice |
| 7   | Price of 0.5                 | Saved           | Reject                  | **Fix it**           | Whole numbers only                           |
| 8   | Type written as `SALE`       | Refused         | Reject                  | Not decided yet      |                                              |

For cases 6 and 7, the AI advised leaving the app as it was. The developer asked
for both to be fixed.

## The developer's reasons

- **Case 6:** The same listing should not be posted twice. This is standard: I
  have not seen a website that allows it. A user can only add different listings.
- **Case 7:** Nobody would post a property with a price of 0.5, so that listing
  cannot be a valid one. I do not want such listings on my website.
