# AI-generated test cases: property-service

- **Suggested by:** Claude (AI), on 28 December 2026
- **Checked by:** the developer, who accepted or rejected each case
- **Tests and code:** written by Claude after the decision

Every case was first tried on the test database to see what really happened.

| #   | Test case                    | Before          | AI's advice | Developer's decision | Result                                       |
| --- | ---------------------------- | --------------- | ----------- | -------------------- | -------------------------------------------- |
| 1   | Expired login token          | Refused         | Accept      | Not decided yet      |                                              |
| 2   | Title of 10,000 letters      | Saved           | Accept      | **Accepted**         | At most 100 letters                          |
| 3   | Price with 300 zeros         | Saved           | Accept      | **Accepted**         | At most 1,000 crore rupees                   |
| 4   | 51 properties, only 50 shown | Worked          | Accept      | Not decided yet      |                                              |
| 5   | City written in Malayalam    | Worked          | Accept      | Not decided yet      |                                              |
| 6   | Same property added twice    | Both were saved | Reject      | **Accepted**         | The same owner cannot add the same one twice |
| 7   | Price of 0.5                 | Saved           | Reject      | **Accepted**         | Whole numbers only                           |
| 8   | Type written as `SALE`       | Refused         | Reject      | Not decided yet      |                                              |

For cases 6 and 7, the developer did not follow the AI's advice.

## Reasons (to be written by the developer)

- Case 6:
- Case 7:
