# Observed motion in the SQL Concepts video

This is a frame study of the 1080 × 1920 reference video. Use a keyword and its linked contact sheet to identify an observable gesture. For course GIFs, choose table layout, movement and handoffs from the [course operation patterns](authoring.md#operation-patterns). In particular the video sends WHERE results across to another table, while the [course WHERE example](authoring.md#worked-timing-for-lesson-22) collapses rejected rows in place. Its LEFT JOIN card also colors unmatched rows earlier than the [course join example](authoring.md#worked-join-for-lesson-35).

## Composition of the original

- **Camera.** Fixed portrait frame, 1080 × 1920. A midnight-blue poster spans approximately x=47–1025, y=74–1811, measured from top left. The black margin, title, underline and grid stay fixed for 17.2 s. The active card's border lights up on a keyword change. The other nine cards remain visible with dimmed results.
- **Typography.** Heavy white “10 SQL CONCEPTS”, with “CONCEPTS” on an electric-purple rounded rectangle. Centered white subtitle “Every Developer Should Know” and a short purple rule. Card headings use bold sans, their numbers are lavender, and data and SQL use monospace. The exact fonts could not be identified from the source.
- **Grid.** Two columns by five rows, read across each row. Card left edges are near x=82 and 553. Top edges are near y=372, 649, 926, 1203 and 1480. Each card measures roughly 435 × 264 px. The table below gives the keyword order.
- **Card.** The keyword sits at upper left and a phase badge at upper right. The action occupies local y≈63–192. A dark SQL strip below has a pink left rule, one or two lines of SQL, and an operation badge. A single caption sits beneath it. Compact tables use dark purple headers and fine borders. An empty destination has headers from the beginning. JOIN uses three regions across the card. DML reserves the right half for the affected count.
- **Palette.** Approximate decoded H.264 samples are `#06091D` for the poster, `#0B0B30` for the card, `#D3C0FF` for the bright border and `#0E4867` for column fill. Data glows cyan, SQL pink, results/additions mint, edits purple and deletions coral. Glow hugs borders and arrows so small type remains legible.
- **Layers.** Poster and inactive cards, active border, fixed table outlines and headers, stationary rows, highlights and connectors, traveling row copies, then badges and SQL. A traveling strip carries the ID and values together.
- **Phase cues.** QUERY highlights the clause and badge in pink. EXECUTION uses a blue badge, subdues the SQL highlight and starts the data motion. RESULT turns the badge mint, lets the movement finish and holds the result. Cross-table arrows are cyan with small outlined squares traveling along them.

## Measured timing

The master has 516 frames at 30 fps, indexed 0–515. Both ends of each range below are inclusive. Phase boundaries follow the visible badge. A row can still be traveling when RESULT appears. At frame 0 the SELECT sequence starts while the DELETE border from the previous loop still glows.

| Card | Keyword | QUERY | EXECUTION | RESULT | Start (s) |
|---|---|---|---|---|---:|
| 1 left | SELECT | 0–16 | 17–33 | 34–51 | 0.000 |
| 1 right | WHERE | 52–68 | 69–85 | 86–102 | 1.733 |
| 2 left | ORDER BY | 103–119 | 120–137 | 138–154 | 3.433 |
| 2 right | GROUP BY | 155–171 | 172–188 | 189–205 | 5.167 |
| 3 left | HAVING | 206–223 | 224–240 | 241–257 | 6.867 |
| 3 right | INNER JOIN | 258–274 | 275–291 | 292–309 | 8.600 |
| 4 left | LEFT JOIN | 310–326 | 327–343 | 344–360 | 10.333 |
| 4 right | INSERT | 361–377 | 378–395 | 396–412 | 12.033 |
| 5 left | UPDATE | 413–429 | 430–446 | 447–463 | 13.767 |
| 5 right | DELETE | 464–481 | 482–498 | 499–515 | 15.467 |

Each card starts from its own copy of the example. The displayed `users(id,name,city)` rows are `3 Cara London`, `1 Ava London`, `4 Dev Rome`, `2 Ben Paris`. The `orders(order_id,user_id)` rows are `101 1`, `102 1`, `103 2`. Eli appears only on INSERT, Ben changes city only on UPDATE, and Dev disappears only on DELETE. The original row order is a drawing choice until ORDER BY supplies an ordering.

## The ten cards

### 01 · SELECT — Retrieve selected columns

`SELECT name FROM users;` A tall cyan outline surrounds the name header and four values. The other columns dim. The three-column source and one-column destination have aligned headers and a transfer lane between them.

At f0008 only the destination header is present. The name column lights at f0019 and an arrow grows at f0024. At f0029 the four names move horizontally with staggered starts. Cara is at or near her slot by f0034 while other names are traveling. Ben is still offset at f0040. At f0048 the output reads Cara, Ava, Dev, Ben. The column-shaped highlight and preserved row alignment make projection visible. [Nine sampled frames](details/01-select.jpg)

### 02 · WHERE — Filter matching rows

`SELECT * FROM users WHERE city = 'London';` The two three-column tables face each other. The predicate glows pink. A wide, shallow cyan scan frame spans a whole row.

All four records are present at f0066. The scanner reaches the first row at f0071, the middle at f0076 and Ben at f0081. The scan indicates evaluation. At f0086 the two London rows light together while Rome and Paris dim. At f0092 Cara and Ava cross the lane with all three fields intact. Both arrive at f0100. The change from scanning to marking distinguishes a row under examination from a passing row. [Nine sampled frames](details/02-where.jpg)

### 03 · ORDER BY — Sort query results

`SELECT name FROM users ORDER BY name ASC;` The working table retains id and city to track the records. A large cyan up-arrow and pink ASC sit on the right. The name column is outlined at the end.

At f0117 the order is Cara, Ava, Dev, Ben. ASC appears at f0122. At f0127 whole rows pass each other vertically and sometimes overlap. By f0132 Ava and Ben have risen. At f0137 the order is Ava, Ben, Cara, Dev. At f0143–0151 their IDs and cities are still paired with the names. [Nine sampled frames](details/03-order-by.jpg)

### 04 · GROUP BY — Group rows for aggregation

`SELECT city, COUNT(*) FROM users GROUP BY city;` Four city strips form the input. The destination has columns for city and count, with room for three groups.

At f0169 all four members are visible. Rome and Paris exchange display positions at f0174–0179. At f0184 London, London, Paris, Rome are highlighted. An arrow appears at f0189 and the group rows arrive at staggered times around f0195. At f0203 the results are London 2, Paris 1, Rome 1. Both London members can be traced to the same count. [Nine sampled frames](details/04-group-by.jpg)

### 05 · HAVING — Filter grouped results

`SELECT city, COUNT(*) FROM users GROUP BY city HAVING COUNT(*) > 1;` Both tables have city and count headers. London 2, Paris 1 and Rome 1 begin as complete group rows.

All three groups remain at f0225. A pink rejection note appears at f0230. Paris and Rome fade at f0235, leaving London highlighted at f0240. A copy of London 2 crosses at f0246 and is settled on the right by f0254. The count stays attached to the group throughout the predicate test. [Nine sampled frames](details/05-having.jpg)

### 06 · INNER JOIN — Return matching combinations

`SELECT name, order_id FROM users INNER JOIN orders ON users.id = orders.user_id;` Users, orders and a two-column result occupy fixed left, center and right regions. Fine cyan lines connect matching keys. The result has three slots.

At f0272 the result is empty. Lines emerge at f0277. At f0282 Ava/id 1 branches to 101 and 102, and Ben/id 2 connects to 103. Cara and Dev dim at f0287. RESULT appears at f0292 while strips are still settling at f0298. At f0306 the rows are Ava 101, Ava 102, Ben 103. The two connections explain Ava's two output rows. [Nine sampled frames](details/06-inner-join.jpg)

### 07 · LEFT JOIN — Keep all left-table rows

`SELECT name, order_id FROM users LEFT JOIN orders ON users.id = orders.user_id;` The same three regions now include five result slots. Cyan denotes matched pairs, while pink links the appearance of an unmatched user to a NULL result.

At f0324 the inputs are visible and at f0329 matching lines appear. Cara and Dev turn pink at f0334–0339. At f0344 the RESULT badge is showing over an empty destination. Rows travel with a stagger at f0350. At f0358 the result reads Cara NULL, Ava 101, Ava 102, Dev NULL, Ben 103. Cara and Dev have no connector to an order. [Nine sampled frames](details/07-left-join.jpg)

### 08 · INSERT — Add new database records

`INSERT INTO users (id, name, city) VALUES (5, 'Eli', 'Berlin');` The left table has room below Ben. The result badge on the right shares the new row's mint color.

At f0375 four rows are visible. Motion starts at f0380. At f0385 the Eli strip moves downward, briefly covering an existing row. It nears the bottom at f0390 and is below Ben at f0395. At f0401–0409 the new row and “1 ROW INSERTED” are lit. The fifth slot is an illustrative display position. [Nine sampled frames](details/08-insert.jpg)

### 09 · UPDATE — Modify existing records

`UPDATE users SET city = 'Rome' WHERE id = 2;` A purple outline isolates Ben's city cell. The note “Paris → Rome” and the “1 ROW UPDATED” badge occupy the right side.

Paris remains at f0427. The cell is outlined at f0432. At f0437 the old and new lettering overlap as their opacity changes and the note appears. Rome is legible at f0442 on the same id 2 row. The badge appears at f0447. At f0461 there are still four rows, with the changed cell outlined. [Nine sampled frames](details/09-update.jpg)

### 10 · DELETE — Remove matching records

`DELETE FROM users WHERE id = 4;` A coral border and fill mark Dev's whole row and match the “1 ROW DELETED” badge.

QUERY ends at f0481. `4 Dev Rome` is highlighted at f0483 and f0488. The text fades at f0493 and a pale block remains at f0498. At f0504 Dev has gone, with Ben still below the gap. At f0512 Ben has moved up next to Ava and the badge is fully visible. Frames f0514 and f0515 have identical RGB content. The interval between disappearance and gap closure shows which record was removed. [Nine sampled frames](details/10-delete.jpg)
