import { prisma } from "./prisma";

const EXCEL_PAPER_TITLE =
  "O/L ICT (2020–2025) — විද්‍යුත් පැතුරුම්පත් (Excel) Essay Paper";

const EXCEL_DOCUMENT_PAPER_TITLE =
  "සාමාන්‍ය පෙළ ICT — Spreadsheet (Excel) ප්‍රශ්න (පසුගිය විභාග ප්‍රශ්න පත්‍ර)";

const DATABASE_DOCUMENT_PAPER_TITLE =
  "සාමාන්‍ය පෙළ ICT — දත්ත සමුදාය (Database) ප්‍රශ්න (පසුගිය විභාග ප්‍රශ්න පත්‍ර)";

let checkedInMemory = false;

export async function ensureOfficialPapers() {
  if (checkedInMemory) return;

  try {
    const existingDbPaper = await prisma.paper.findFirst({
      where: { title: DATABASE_DOCUMENT_PAPER_TITLE },
      select: { id: true },
    });

    if (!existingDbPaper) {
      await prisma.paper.create({
        data: {
          title: DATABASE_DOCUMENT_PAPER_TITLE,
          subject: "O/L ICT — Database",
          description:
            "සාමාන්‍ය පෙළ ICT පසුගිය විභාග ප්‍රශ්න පත්‍රවල දත්ත සමුදාය (Database) Essay ප්‍රශ්න 6 — සම්පූර්ණ වගු සහ උප ප්‍රශ්න ඒ ආකාරයෙන්ම ඇතුළත් කර ඇත.",
          durationMinutes: 90,
          status: "PUBLISHED",
          questions: {
            create: [
              {
                orderIndex: 1,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 1
පහත දැක්වෙන්නේ පාසලක සිසුන්, ක්‍රීඩා ඉසව් සහ ඒවාට ලියාපදිංචි වීම පිළිබඳ දත්ත ගබඩා කිරීමට භාවිත කරන දත්ත සමුදායක වගු කිහිපයකි.

STUDENT (සිසුන්)
| S_id | S_name | Class |
| S001 | Amal | 11A |
| S002 | Fathima | 11B |
| S003 | Nipun | 11A |
| S004 | Senuri | 11C |

EVENT (ඉසව්)
| E_id | E_name | Category |
| E01 | 100m | Track |
| E02 | Long jump | Field |
| E03 | 200M | Track |
| E04 | Shot put | Field |

REGISTRATION (ලියාපදිංචි වීම)
| S_id | E_id | Reg_date |
| S001 | E01 | 05/02/2026 |
| S001 | E02 | 05/02/2026 |
| S004 | E01 | 06/02/2026 |
| S003 | E02 | 07/02/2026 |

(i) නව සිසුවෙකු (S_id: S006, Class: 11A) 10/02/2026 දින Long jump (E_id: E02) ඉසව්වට ලියාපදිංචි වී ඇත. එය සඳහා අදාළ වගුවලට ඇතුළත් කළ යුතු පේළි ලියා දක්වන්න.
සටහන: සෑම නව රේඛාවක්ම වගුවේ නම → (ක්ෂේත්‍රයේ අගය1, ක්ෂේත්‍රයේ අගය2, ...) ආකාරයට පමණක් භාවිත කරන්න. උදා., STUDENT(S001, Amal, 11A)

(ii) '100m' ඉසව්වට ලියාපදිංචි වූ සිසුන්ගේ නම් (S_name) පෙන්වීමට අවශ්‍ය ය. මෙම අවශ්‍යතාව සඳහා කුමන වගු සම්බන්ධ කළ යුතු ද?

(iii) එක් එක් ඉසව්වට ලියාපදිංචි වී ඇති සිසුන්ගේ ගණන ලබා ගැනීමට අවශ්‍ය නම්, කුමන වගුව / ක්ෂේත්‍රය භාවිත කළ යුතු ද?

(iv) එක් එක් ඉසව්වට පුහුණුකරුවෙකු (coach) බැගින් සිටී. එක් පුහුණුකරුවෙකු ඉසව් කිහිපයකට පුහුණු කළ හැකි ය. පුහුණුකරුවන්ගේ නම (C_name) සහ දුරකථන අංකය (C_phone) දත්ත පුනරාවර්තනය (duplicate) නොකර ගබඩා කිරීමට අවශ්‍ය ය. මෙම අවශ්‍යතාව සඳහා:
    (a) ඇතුළත් කළ යුතු නව වගුවේ නම සහ ක්ෂේත්‍ර නාම ලියා දක්වන්න.
    (b) ඉහත වගුවේ ප්‍රාථමික යතුර සහ දැනට පවතින වගුවල කළ යුතු වෙනස්කම් ලියා දක්වන්න.

(v) REGISTRATION වගුවේ (S004, E01, 08/02/2026) පේළියක් ඇතුළත් කළ හැකි ද? ඔබේ පිළිතුරට හේතු දක්වන්න.`,
                markingHint:
                  "(i) STUDENT → (S006, <Name>, 11A), REGISTRATION → (S006, E02, 10/02/2026) | (ii) STUDENT, EVENT, REGISTRATION | (iii) REGISTRATION වගුව (E_id / S_id ක්ෂේත්‍ර) | (iv)(a) COACH (C_id, C_name, C_phone) (b) PK: C_id; EVENT වගුවට C_id ආගන්තුක යතුර ලෙස එක් කිරීම | (v) නොහැක (S_id + E_id සංයුක්ත ප්‍රාථමික යතුර නිසා (S004, E01) දැනටමත් පවතී — හෝ Reg_date ද PK කොටසක් නම් හැක).",
              },
              {
                orderIndex: 2,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 2
පහත දැක්වෙන්නේ වාහන කුලියට දෙන සමාගමක කුලියට ඇති වාහන, ගනුදෙනුකරුවන්ගේ විස්තර සහ කුලියට දීම පිළිබඳ දත්ත ආවරණය කිරීමට භාවිත කරන දත්ත සමුදායක වගු කිහිපයකි.

VEHICLE (වාහන)
| V_id | V_model | V_type |
| V001 | Honda Civic | Car |
| V002 | Toyota Corolla | Car |
| V003 | Nissan X-Trail | SUV |
| V004 | Ford Ranger | Pickup Truck |

CUSTOMER (ගනුදෙනුකරු)
| C_id | C_name |
| 4001 | Saman |
| 4002 | Almeida |
| 4003 | Shane |
| 4004 | Ahmed |

RENTAL (කුලියට දීම)
| C_id | V_id | Rental_date |
| 4001 | V002 | 12/01/2025 |
| 4002 | V001 | 13/01/2025 |
| 4003 | V003 | 14/01/2025 |
| 4001 | V004 | 15/01/2025 |

(i) Tom නම් ගනුදෙනුකරුවෙකු (C_id: 4005), 20/02/2025 දින Ford Ranger (V_id: V004) වාහනය කුලියට ගනී. එය සඳහා අදාළ වගුවලට ඇතුළත් කළ යුතු පේළි ලියා දක්වන්න.
සටහන: සෑම නව රේඛාවක්ම වගුවේ නම → (ක්ෂේත්‍රයේ අගය1, ක්ෂේත්‍රයේ අගය2, ...) ආකාරයට පමණක් භාවිත කරන්න. උදා., CUSTOMER → (4001, Saman)

(ii) Toyota Corolla වාහනය කුලියට ගත් ගනුදෙනුකරුගේ නම (C_name) පෙන්වීමට අවශ්‍ය ය. මෙම අවශ්‍යතාව සඳහා කුමන වගු සම්බන්ධ කළ යුතු ද?

(iii) සෑම වාහනයකටම නිශ්චිත කුලී ගාස්තුවක් (rental rate) ඇත. Rental_rate යන නව ක්ෂේත්‍රය එකතු කිරීමට අවශ්‍ය නම්, එය කුමන වගුවට එක් කළ යුතු ද?

(iv) කුලියට දෙන ලද වාහනයක් නැවත භාර දුන් දිනය (return date) එකතු කිරීමට අවශ්‍ය ය. එම Return_date ක්ෂේත්‍රය කුමන වගුවට එක් කළ යුතු ද?

(v) එක් එක් වාහනයක් නඩත්තු කිරීම සඳහා තාක්ෂණික නිලධාරියෙකු (technician) පත් කෙරේ. දත්ත පුනරාවර්තනය (duplicate) නොකර, එක් එක් තාක්ෂණික නිලධාරියාගේ නම සහ දුරකථන අංකය ගබඩා කිරීමට අවශ්‍ය ය. (එකම තාක්ෂණික නිලධාරියා වාහන කිහිපයක් සඳහා පත් කළ හැකි බව සලකන්න.) මෙම අවශ්‍යතාව සඳහා:
    (a) ඇතුළත් කළ යුතු නව වගුවේ ක්ෂේත්‍ර නාම ලියා දක්වන්න.
    (b) ඉහත වගුවල කළ යුතු වෙනස්කම් ඇත්නම් ඒවා ලියා දක්වන්න.`,
                markingHint:
                  "(i) CUSTOMER → (4005, Tom), RENTAL → (4005, V004, 20/02/2025) | (ii) VEHICLE, CUSTOMER, RENTAL | (iii) VEHICLE | (iv) RENTAL | (v)(a) TECHNICIAN (Tech_id, Tech_name, Tech_phone) (b) VEHICLE වගුවට Tech_id ආගන්තුක යතුර ලෙස එක් කිරීම.",
              },
              {
                orderIndex: 3,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 3
පහත දැක්වෙන්නේ විශ්වවිද්‍යාලයක සිසුන් / සිසුවියන්, පාඨමාලා සහ ඒවාට නාම ලේඛනගත කිරීම ආවරණය කිරීමට භාවිත කරන දත්ත සමුදායක වගු කිහිපයකි.

STUDENT (සිසුවා / සිසුවිය)
| Student_id | First_name | Last_name |
| S1000 | Saman | Perera |
| S1001 | Raj | Selvam |
| S1002 | Shane | Almeida |
| S1003 | Moshin | Ahmed |

COURSE (පාඨමාලාව)
| Course_id | Course_name | Credits | Department |
| C200 | Programming | 4 | Computer Science |
| C201 | Organic Chemistry | 3 | Chemistry |
| C202 | English Literature | 3 | English |
| C203 | Molecular Biology | 4 | Biology |
| C204 | Web Development | 3 | Computer Science |

ENROLMENT (නාම ලේඛනගත කිරීම)
| Student_id | Course_id | Enrolment_date |
| S1001 | C200 | 05-01-2024 |
| S1002 | C203 | 04-01-2024 |
| S1001 | C204 | 05-01-2024 |
| S1003 | C202 | 06-01-2024 |

(i) (a) ENROLMENT වගුවේ ප්‍රාථමික යතුර ලියා දක්වන්න.
    (b) ENROLMENT වගුවේ ආගන්තුක යතුරු (foreign keys) ලියා දක්වන්න.

(ii) පහත සඳහන් දෑ සඳහා කුමන වගු යාවත්කාලීන කළ යුතු ද?
    (a) Cyber Security නමින් නව පාඨමාලාවක් Computer Science Department විසින් ඇතුළත් කිරීම
    (b) නව සිසුවෙකු විසින් Organic Chemistry පාඨමාලාවට නම ලේඛනගත වීම

(iii) ක්‍රෙඩිට් (Credits) 3 ක් සහිත Inorganic Chemistry නමින් නව පාඨමාලාවක් (CourseID: C228) Chemistry Department විසින් හඳුන්වා දෙනු ලැබේ. එම පාඨමාලාවට Saman Perera 08-01-2024 දිනදීත්, Moshin Ahmed 09-01-2024 දිනදීත් නම ලේඛනගත වේ. මෙම වෙනස්කම් කිරීම සඳහා අදාළ වගුවලට එක් කළ යුතු නව රේඛා ලියා දක්වන්න.
සටහන: සෑම නව රේඛාවක්ම වගුවේ නම → (ක්ෂේත්‍රයේ අගය1, ක්ෂේත්‍රයේ අගය2, ...) ආකාරයට පමණක් භාවිත කරන්න. උදා., STUDENT → (S1000, Saman, Perera)

(iv) S1001 සිසුවා විසින් නාමලේඛනගත වී ඇති සියලුම පාඨමාලාවල Course_id පමණක් දැක්වීමට අවශ්‍ය ය. පාඨමාලාවේ නම ද පෙන්වීමට අවශ්‍ය නම්, මෙම අවශ්‍යතාව සඳහා කුමන වගු සම්බන්ධ කළ යුතු ද?

(v) එක් එක් පාඨමාලාව ඉගැන්වීම සඳහා එක් ගුරුවරයෙකු / ගුරුවරියක් පත් කෙරේ. ඔවුන්ගේ නම සහ දුරකථන අංකය සහිත Teacher_name සහ Teacher_phone යන ක්ෂේත්‍ර ඇතුළත් කිරීමට අවශ්‍ය ය. මෙම අවශ්‍යතාව සඳහා කළ යුතු වගු වෙනස්කම් ලියා දක්වන්න.`,
                markingHint:
                  "(i)(a) Student_id + Course_id (Composite PK) (b) Student_id, Course_id | (ii)(a) COURSE (b) STUDENT, ENROLMENT | (iii) COURSE → (C228, Inorganic Chemistry, 3, Chemistry), ENROLMENT → (S1000, C228, 08-01-2024), ENROLMENT → (S1003, C228, 09-01-2024) | (iv) ENROLMENT, COURSE | (v) TEACHER (Teacher_id, Teacher_name, Teacher_phone) නව වගුවක් සාදා COURSE වගුවට Teacher_id FK ලෙස එක් කිරීම (හෝ 1:1 නම් COURSE වගුවට එක් කිරීම).",
              },
              {
                orderIndex: 4,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 4
පාසලක ක්‍රීඩා භාණ්ඩ සිසුන්ට ලබා දෙයි. ක්‍රීඩා භාණ්ඩ ලබා ගැනීම සහ ආපසු දීම පිළිබඳ තොරතුරු දත්ත සමුදායක ගබඩා කර ඇත. එහි වගු කිහිපයක් පහත දැක්වේ.

Student (සිසුන්)
| StudentID | StudentName | Grade |
| S001 | Saman | 7 |
| S002 | Kamalan | 8 |
| S003 | Shane | 8 |
| S004 | Ahmed | 9 |

Item (අයිතම)
| ItemID | ItemType |
| 001 | Badminton racket |
| 002 | Volleyball |
| 003 | Cricket bat |
| 004 | Basketball |
| 005 | Cricket bat |

Borrowed_Items (ලබා ගත් අයිතම)
| ItemID | StudentID | BorrowedDateTime | ReturnedDateTime |
| 002 | S002 | 10/02/2023 14:00:05 | 15/02/2023 14:15:10 |
| 004 | S001 | 13/02/2023 14:08:00 | 01/03/2023 14:16:00 |
| 004 | S003 | 05/04/2023 14:15:00 | NULL |
| 005 | S004 | 05/04/2023 14:20:00 | NULL |
| 001 | S002 | 06/04/2023 14:00:06 | NULL |

(i) (a) Borrowed_Items වගුවේ ප්‍රාථමික යතුර ලියා දක්වන්න.
    (b) Borrowed_Items වගුවේ ආගන්තුක යතුරු (foreign keys) ලියා දක්වන්න.

(ii) පහත සඳහන් දෑ සඳහා කුමන වගු යාවත්කාලීන කළ යුතු ද?
    (a) tennis racket නමින් නව අයිතමයක් දත්ත සමුදායට ඇතුළත් කිරීම
    (b) සිසුවෙකු වන Shane විසින් 20/04/2023 දින අයිතමයක් ලබා ගැනීම

(iii) රාජ් (Raj) නම් සිසුවෙකු (StudentID: S150) 10 ශ්‍රේණියට (Grade) ඇතුළත් කරන ලදී. 25/04/2023 දින 14:00:05 වේලාවේදී ඔහු Cricket bat (ItemID: 005) ලබා ගත්තේ ය. මෙම වෙනස්කම් සඳහා අදාළ වගුවලට ඇතුළත් කළ යුතු නව රේඛා ලියා දක්වන්න.
සටහන: සෑම රේඛාවක්ම වගුවේ නම → (ක්ෂේත්‍රය1, ක්ෂේත්‍රය2, ...) ආකාරයට පමණක් භාවිත කරන්න.

(iv) 05/04/2023 දින ලබා ගත් අයිතම ආපසු භාර නොදුන් සිසුන්ගේ නම් (StudentName) සහ අයිතම වර්ගය (item type) පෙන්වීමට අවශ්‍ය ය. මෙම අවශ්‍යතාව සඳහා කුමන වගු සම්බන්ධ කළ යුතු ද?`,
                markingHint:
                  "(i)(a) ItemID + StudentID + BorrowedDateTime (or ItemID + BorrowedDateTime) (b) ItemID, StudentID | (ii)(a) Item (b) Borrowed_Items | (iii) Student → (S150, Raj, 10), Borrowed_Items → (005, S150, 25/04/2023 14:00:05, NULL) | (iv) Student, Item, Borrowed_Items",
              },
              {
                orderIndex: 5,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 5
පහත දැක්වෙන දත්ත සමුදාය ආපන ශාලාවක අයිතම (items), මිලදී ගැනීම් (purchases) සහ සැපයුම්කරුවන් (suppliers) පිළිබඳ තොරතුරු ගබඩා කිරීමට භාවිත කරයි. සැපයුම්කරුවන්ගෙන් අයිතම මිලදී ගැනීමේදී විවිධ සැපයුම්කරුවන් විවිධ මිල ගණන් අය කරයි.

අයිතම (Item) වගුව
(ආපන ශාලාවේ අලෙවි කරන අයිතමවල දත්ත, එහි විකුණුම් මිල (Selling_Price) රුපියල්වලින් අඩංගු වේ.)
| Item_ID | Item_Name | Selling_Price |
| F001 | Tea bun | 40 |
| F002 | Fish roll | 70 |
| F003 | Chicken roll | 65 |
| F004 | Vegetable roll | 60 |

මිලදී ගැනීම් (Purchase) වගුව
(විවිධ සැපයුම්කරුවන්ගෙන් අයිතම මිලදී ගැනීමේ දත්ත. එකම ආහාර වර්ගය විවිධ මිල ගණන්වලට ලබා ගත හැක.)
| Item_ID | Supplier_ID | Purchasing_Price |
| F001 | S007 | 30 |
| F001 | S004 | 35 |
| F003 | S001 | 60 |
| F004 | S004 | 55 |

සැපයුම්කරු (Supplier) වගුව
(සැපයුම්කරුවන්ගේ දත්ත ඇතුළත් වේ.)
| Supplier_ID | Supplier_Name | Supplier_Location |
| S001 | Saman | Maradana |
| S002 | Raj | Borella |
| S003 | Sharaf | Dematagoda |
| S004 | Shane | Maradana |

(i) (a) Purchase වගුවේ ප්‍රාථමික යතුර ලියන්න.
    (b) Purchase වගුවේ ආගන්තුක යතුරු ලියන්න.

(ii) පහත සඳහන් දෑ සඳහා යාවත්කාලීන කළ යුතු වගු මොනවා ද?
    (a) S004 යන සැපයුම්කරුගේ ස්ථානය (Supplier_Location) රාජගිරිය (Rajagiriya) වෙත වෙනස් කිරීම
    (b) සැපයුම්කරුවන් විසින් මාළු රෝල් එකක් රු. 80 බැගින් අලෙවි කිරීම සඳහා විකුණුම් මිල වෙනස් කිරීම

(iii) වැල්ලවත්තේ (Wellawatte) සිටින කමල් (Kamal) නමැති නව සැපයුම්කරුවෙකු (Supplier_ID: S008) එකක් රු. 50 බැගින් එළවළු රෝල්ස් (vegetable rolls) සැපයීම ආරම්භ කරයි. ඉහත වෙනස්කම් ඇති කිරීමට අදාළ වගුවල ඇතුළත් කළ යුතු නව රේඛා ලියා දක්වන්න.
සෑම රේඛාවක්ම වගුවේ නම → (ක්ෂේත්‍රය1, ක්ෂේත්‍රය2, ...) ආකාරයෙන් පමණක් භාවිත කරන්න.

(iv) ආපන ශාලාවට මාළු රෝල්ස් (fish rolls) සපයන්නන්ගේ නම් සොයාගැනීම සඳහා විමසුමක් (query) ලිවීමේදී සම්බන්ධ කළ යුතු අදාළ වගු මොනවා ද?`,
                markingHint:
                  "(i)(a) Item_ID + Supplier_ID (b) Item_ID, Supplier_ID | (ii)(a) Supplier (b) Item | (iii) Supplier → (S008, Kamal, Wellawatte), Purchase → (F004, S008, 50) | (iv) Item, Purchase, Supplier",
              },
              {
                orderIndex: 6,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 6
විශ්වවිද්‍යාලයක සුපරීක්ෂකවරුන් (Supervisor), ව්‍යාපෘති (Project) සහ සුපරීක්ෂකවරුන් විසින් සුපරීක්ෂණය කරන ව්‍යාපෘති පිළිබඳ තොරතුරු ගබඩා කිරීමට භාවිත කර ඇති සම්බන්ධිත වගු පහත දැක්වේ.

සුපරීක්ෂක (Supervisor) වගුව
| SupervisorID | FirstName | LastName | DepartmentName |
| S01 | Anil | Priyantha | Computer Science |
| S02 | Mohamed | Nazwar | Chemistry |
| S03 | Raj | Selvam | Physics |
| S04 | Anura | Wijenayake | Computer Science |
| S05 | Keerthi | Nanayakkara | Mathematics |
| ⋮ |  |  |  |

ව්‍යාපෘති (Project) වගුව
| ProjectID | StartDate |
| P001 | 05/03/2019 |
| P002 | 05/03/2019 |
| P003 | 05/03/2019 |
| P004 | 05/03/2018 |
| P005 | 10/04/2020 |
| ⋮ |  |

සුපරීක්ෂක_ව්‍යාපෘති (Supervisor_Project) වගුව
| SupervisorID | ProjectID | Allowance |
| S01 | P003 | 20,000 |
| S02 | P002 | 10,000 |
| S02 | P001 | 15,000 |
| S03 | P001 | 10,000 |
| S04 | P001 | 12,000 |

(i) පහත වගන්ති සත්‍ය හෝ අසත්‍ය ලෙස ලියන්න.
    (a) SupervisorID යනු Supervisor_Project වගුවේ ආගන්තුක යතුරකි.
    (b) ProjectID යනු Supervisor_Project වගුවේ ප්‍රාථමික යතුරකි.

(ii) පහත වෙනස්කම් ඇති කිරීම සඳහා යාවත්කාලීන කළ යුතු වගු මොනවා ද?
    (a) P002 ව්‍යාපෘතියට රු. 10,000 ක දීමනාවක් (Allowance) සහිත සුපරීක්ෂකවරයා ලෙස අනුර විජේනායක (Anura Wijenayake) පත් කිරීම
    (b) රසායන විද්‍යා (Chemistry) දෙපාර්තමේන්තුවේ නව සුපරීක්ෂකවරයෙකු (SupervisorID: S06) ඇතුළත් කර, ඔහු රු. 15,000 ක දීමනාවක් සහිතව P003 ව්‍යාපෘතියට පත් කිරීම

(iii) මොහොමඩ් නස්වර් (Mohamed Nazwar) සහ රාජ් සෙල්වම් (Raj Selvam) සුපරීක්ෂකවරුන් යටතේ 15/09/2020 දින නව ව්‍යාපෘතියක් (ProjectID: P006) ආරම්භ කරන ලදී. එක් එක් සුපරීක්ෂකවරයාට රු. 11,000 බැගින් දීමනාවක් ලැබේ. ඉහත වෙනස්කම් ඇති කිරීම සඳහා අදාළ වගුවල ඇතුළත් කළ යුතු නව රේඛා ලියා දක්වන්න.
සෑම රේඛාවක්ම වගුවේ නම → (ක්ෂේත්‍රය1, ක්ෂේත්‍රය2, ...) ආකාරයෙන් පමණක් භාවිත කරන්න.

(iv) P001 ව්‍යාපෘතියේ සුපරීක්ෂණය කරන සුපරීක්ෂකවරයා / සුපරීක්ෂකවරුන්ගේ දෙපාර්තමේන්තුවේ නාමය(න්) (DepartmentName) පෙන්වීම සඳහා ලිවිය යුතු විමසුම (query) සඳහා සම්බන්ධ කළ යුතු වඩාත් යෝග්‍යතම වගු මොනවා ද?`,
                markingHint:
                  "(i)(a) සත්‍ය (True) (b) අසත්‍ය (False — SupervisorID + ProjectID සංයුක්ත PK වේ) | (ii)(a) Supervisor_Project (b) Supervisor, Supervisor_Project | (iii) Project → (P006, 15/09/2020), Supervisor_Project → (S02, P006, 11,000), Supervisor_Project → (S03, P006, 11,000) | (iv) Supervisor, Supervisor_Project",
              },
            ],
          },
        },
      });
    }

    const existingDocPaper = await prisma.paper.findFirst({
      where: { title: EXCEL_DOCUMENT_PAPER_TITLE },
      select: { id: true },
    });

    if (!existingDocPaper) {
      await prisma.paper.create({
        data: {
          title: EXCEL_DOCUMENT_PAPER_TITLE,
          subject: "O/L ICT — Spreadsheet (Excel)",
          description:
            "සාමාන්‍ය පෙළ ICT පසුගිය විභාග ප්‍රශ්න පත්‍රවල Spreadsheet (Excel) Essay ප්‍රශ්න 6 — සම්පූර්ණ වගු සහ උප ප්‍රශ්න ඒ ආකාරයෙන්ම ඇතුළත් කර ඇත.",
          durationMinutes: 90,
          status: "PUBLISHED",
          questions: {
            create: [
              {
                orderIndex: 1,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 1
එක් ප්‍රදේශයක විවිධ නිවාසවල මාසික විදුලි බිල ගණනය කිරීමට සකස් කරන ලද පැතුරුම්පතක කොටසක් පහත දැක්වේ.
|  | A | B | C | D | E | F |
| 1 | MONTHLY ELECTRICITY BILL CALCULATOR <td colspan=6/> |
| 2 |  |  |  |  |  |  |
| 3 | Cost per Unit (Rs.): <td colspan=2/> | 20 |  |  |  |
| 4 | S.N | Household No | Units Used (kWh) | Percentage of Units | Total Bill (Rs.) |  |
| 5 | 1 | 0003990 | 80 | 16% | 1,600.00 |  |
| 6 | 2 | 0003991 | 120 | 24% | 2,400.00 |  |
| 7 | 3 | 0003992 | 30 | 6% | 600.00 |  |
| 8 | 4 | 0003993 | 200 | 41% | 4,000.00 |  |
| 9 | 5 | 0003994 | 0 | 0% | 0.00 |  |
| 10 | 6 | 0003995 | 60 | 12% | 1,200.00 |  |
| 11 |  |  |  |  |  |  |
| 12 | Total Consumption (Units) <td colspan=4/> | 490 |  |
| 13 | Average Electricity Consumption <td colspan=4/> | 81.67 |  |
| 14 |  |  |  |  |  |  |
| 15 | =C5*2+D$5+$F5 <td colspan=3/> |  |  |  |
| 16 |  |  |  |  |  |  |
| 17 |  |  |  |  |  |  |
| 18 |  |  |  |  |  |  |

(i) Total Bill (Rs.) = Units Used (kWh) × Cost per Unit (Rs.) ලෙස ගණනය කෙරේ. Household No. 0003990 හි මුළු බිල (Total Bill) ගණනය කිරීමට E5 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න. එම සූත්‍රය E6 සිට E10 තෙක් පිටපත් කළ විට අනෙකුත් නිවාසවල බිල් නිවැරදිව ගණනය විය යුතුය.

(ii) පහත එක් එක් අවස්ථාව සඳහා ලිවිය යුතු සූත්‍ර ලියා දක්වන්න.
    (a) මුළු විදුලි පරිභෝජනය (total electricity consumption) ලබා ගැනීමට E12 කොටුවේ ලියනු ලැබිය යුතු සූත්‍රය.
    (b) සාමාන්‍ය විදුලි පරිභෝජනය (average electricity consumption) ලබා ගැනීමට E13 කොටුවේ ලියනු ලැබිය යුතු සූත්‍රය.

(iii) පහත රූපයේ 1 සිට 11 තෙක් අංක දක්වා ඇත්තේ පැතුරුම්පත් මෘදුකාංගයක ඇති ආකෘතිකරණ (formatting) බොත්තම් ය. ඉහත පැතුරුම්පතේ පහත සඳහන් කොටුවල දක්වා ඇති ආකෘතිකරණය ලබා ගැනීමට භාවිත කළ යුතු බොත්තම්වල අංක ලියා දක්වන්න.
| 1 | 2 | 3 | Wrap Text (6) <td colspan=2/> | General <td colspan=2/> |
| 4 | 5 | Merge & Center (7) | $ (8) | % (9) | , (10) | .00 (11) |
| Alignment <td colspan=7/> |
    (a) A1        (b) C4        (c) D5        (d) E5

(iv) එක් එක් නිවාසය විසින් භාවිත කරන ලද ඒකක ප්‍රමාණය (Units Used), මුළු පරිභෝජනයට සාපේක්ෂව ප්‍රතිශතයක් (Percentage of Units) ලෙස ලබා ගැනීමට D5 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න. එම සූත්‍රය D6 සිට D10 තෙක් පිටපත් කළ විට නිවැරදි අගයන් ලැබිය යුතුය.

(v) =C5*2+D$5+$F5 සූත්‍රය B15 කොටුවෙහි ඇතුළත් කර ඇත. එම සූත්‍රය B16 කොටුවට පිටපත් කළ විට, B16 කොටුවේ ලැබෙන සූත්‍රය ලියා දක්වන්න.

(vi) C15 කොටුවේ =C6/(C7*C9)/C5*C8-C10^C9 සූත්‍රය ද, C16 කොටුවේ =COUNT(C5:C10,E5:E10) සූත්‍රය ද ඇතුළත් කර ඇත. C15 සහ C16 කොටුවල ලැබෙන අගයන් ලියා දක්වන්න.`,
                markingHint:
                  "(i) =C5*$C$3 (or =C5*C$3) | (ii)(a) =SUM(C5:C10) (b) =AVERAGE(C5:C10) | (iii)(a) 7 (b) 6 (c) 9 (d) 10, 11 | (iv) =C5/$E$12 | (v) =C6*2+D$5+$F6 | (vi) C15: #DIV/0! (C7*C9=0), C16: 12",
              },
              {
                orderIndex: 2,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 2
පාසල් වැඩමුළුවක ආදායම් (Income) සහ වියදම් (Expenses) පහත පැතුරුම්පතෙහි දැක්වේ.
|  | A | B | C | D | E |
| 1 |  |  |  |  |  |
| 2 | Workshop Budget - 2025 <td colspan=5/> |
| 3 |  |  |  |  |  |
| 4 | No of Participants | 200 | Date | Monday, December 30, 2024 <td colspan=2/> |
| 5 |  |  |  |  |  |
| 6 | Category | Description | Quantity | Unit Cost/Price (Rs) | Total Amount |
| 7 | Income |  |  |  |  |
| 8 | Registration Fee | Workshop registration | 200 | 2,500.00 | 500,000.00 |
| 9 | Sponsorship | Corporate sponsorship | 2 | 100,000.00 | 200,000.00 |
| 10 | Sales | T-shirts and mugs | 50 | 2,000.00 | 100,000.00 |
| 11 | Total Income <td colspan=4/> | 800,000.00 |
| 12 | Expenses |  |  |  |  |
| 13 | Lunch | Lunch (Packs) | 200 | 1,500.00 | 300,000.00 |
| 14 | Materials | Workshop Kits | 200 | 500.00 | 100,000.00 |
| 15 | Refreshments | Morning Tea | 200 | 750.00 | 150,000.00 |
| 16 | Transportation | Speaker travel costs | 1 | 1,000.00 | 1,000.00 |
| 17 | Decoration | Event banners and flowers | 10 | 8,000.00 | 80,000.00 |
| 18 | T-Shirt/Mugs Printing | Cost of T-shirt and Mugs printing | 50 | 1,500.00 | 75,000.00 |
| 19 | Total Expenses <td colspan=4/> | 706,000.00 |
| 20 | Net Income <td colspan=4/> | 94,000.00 |
| 21 | Profit % <td colspan=4/> | 11.8% |

(i) ලියාපදිංචි ගාස්තුවේ (Registration Fee) මුළු එකතුව (Total Amount) ගණනය කිරීමට E8 කොටුවට ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) පහත එක් එක් අවස්ථාව සඳහා ලිවිය යුතු සූත්‍ර ලියා දක්වන්න.
    (a) මුළු ආදායම (Total Income) E11 කොටුවේ ගණනය කිරීමට
    (b) මුළු වියදම (Total Expenses) E19 කොටුවේ ගණනය කිරීමට

(iii) ශුද්ධ ආදායම (Net Income) යනු මුළු ආදායමෙන් (Total Income) මුළු වියදම (Total Expenses) අඩු කිරීමෙන් ලැබෙන අගය යැයි සලකන්න. එම අගය ගණනය කිරීමට E20 කොටුවේ ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.

(iv) සහභාගිවන්නන්ගේ ගණන (No of participants) B4 කොටුවේ 200 ලෙස ඇතුළත් කර ඇත. C8, C13, C14 සහ C15 කොටුවල 200 වෙනුවට එම කොටුවල ඇතුළත් කළ යුතු සූත්‍රය / කොටු යොමුව ලියා දක්වන්න.

(v) පහත දැක්වෙන කොටුවල ආකෘතිකරණ (formatting) සඳහා ගැලපෙන විකල්ප (options), දී ඇති ලැයිස්තුවෙන් තෝරා ලියන්න.
    (a) E4
    (b) E20
    සටහන: {1 - Date, 2 - Decimal Places, 3 - Number, 4 - Percentage, 5 - Thousands separator, 6 - Time}

(vi) පහත එක් එක් අවස්ථාව සඳහා වඩාත් සුදුසු වට (pie) ප්‍රස්තාරය නිර්මාණය කිරීමට තෝරා ගත යුතු දත්ත ලියා දක්වන්න.
    (a) ආදායම (Income) හි විවිධ කොටස්වල මුළු එකතුව (Total Amount) දැක්වීමට
    (b) වියදම් (Expenses) හි විවිධ කොටස්වල මුළු එකතුව (Total Amount) දැක්වීමට

(vii) C20 කොටුවේ ඇතුළත් කළ =C17^C9/2-(180-C10*3) සූත්‍රයෙන් ලැබෙන අගය කුමක් ද?`,
                markingHint:
                  "(i) =C8*D8 | (ii)(a) =SUM(E8:E10) (b) =SUM(E13:E18) | (iii) =E11-E19 | (iv) =$B$4 (or =B4) | (v)(a) 1 (b) 3, 2, 5 | (vi)(a) A8:A10, E8:E10 (b) A13:A18, E13:E18 | (vii) 20",
              },
              {
                orderIndex: 3,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 3
ශ්‍රී ලංකාවේ ICT භාවිතය 2014 – 2020 කාලසීමාවට අදාළ සංඛ්‍යාලේඛන සහිත පැතුරුම්පතෙහි කොටසක් පහත දැක්වේ.
|  | A | B | C | D | E | F |
| 1 | ICT Adoption of Srilanka in 2014-2020 <td colspan=6/> |
| 2 | Year | Fixed telephone subscriptions | Fixed broadband subscriptions | Mobile cellular subscriptions | Number of Internet users | Difference of Mobile Cellular users and Internet users |
| 3 | 2014 | 2,709,848 | 567,601 | 22,123,000 | 2,230,142 | 19,892,858 |
| 4 | 2015 | 3,287,676 | 625,917 | 23,899,642 | 2,581,740 | 21,317,902 |
| 5 | 2016 | 2,479,802 | 892,184 | 25,797,200 | 3,235,250 | 22,561,950 |
| 6 | 2017 | 2,603,178 | 1,220,504 | 28,199,084 | 4,580,952 | 23,618,132 |
| 7 | 2018 | 2,473,875 | 1,544,313 | 30,282,984 | 5,610,985 | 24,671,999 |
| 8 | 2019 | 2,291,464 | 1,666,317 | 28,352,588 | 6,278,403 | 22,074,185 |
| 9 | 2020 | 2,607,868 | 1,781,530 | 29,730,464 | 7,600,277 | 22,130,187 |
| 10 | Lowest value | 2,291,464 |  |  |  |  |
| 11 | Highest value |  | 1,781,530 |  |  |  |
| 12 | Source: https://ourworldindata.org/ <td colspan=6/> |

(i) F තීරුවේ දැක්වෙන්නේ ජංගම දුරකථන (Mobile cellular subscriptions) සහ අන්තර්ජාල භාවිත කරන්නන්ගේ (Number of Internet users) ගණන අතර වෙනසයි. 2014 වසරට අදාළ අගය D සහ E තීරුවල අගයන් අඩු කිරීමෙන් ගණනය කෙරේ. ප්‍රතිඵලය ලබා ගැනීමට F3 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) 2015 – 2020 කාලසීමාවට අදාළ අගයන් ලබා ගැනීම සඳහා F3 කොටුවේ ඇතුළත් කළ සූත්‍රය F4:F9 කොටු පරාසයට පිටපත් කරන ලදී. එවිට 2019 වසරට අදාළ F8 කොටුවේ ඇති සූත්‍රය ලියා දක්වන්න.

(iii) (a) ස්ථාවර දුරකථන (Fixed telephone subscriptions) වල අඩුම අගය ලබා ගැනීමට B10 කොටුවේ ලිවිය යුතු සූත්‍රය කුමක් ද?
    (b) ස්ථාවර බ්‍රෝඩ්බෑන්ඩ් (Fixed broadband subscriptions) වල වැඩිම අගය ලබා ගැනීමට C11 කොටුවේ ලිවිය යුතු සූත්‍රය කුමක් ද?

(iv) B3:F11 කොටු පරාසයේ අගයන් ඉලක්කම් 1000 වෙන් කර දශමස්ථාන රහිතව පෙන්වීම සඳහා පහත පියවර නිවැරදි අනුපිළිවෙලට ලියා දක්වන්න.
| පියවර | විස්තරය |
| A | 'Number' ටැබය (Tab) තෝරා ඊට යටතේ ඇති 'Number' තෝරන්න |
| B | 'OK' ක්ලික් කරන්න |
| C | Decimal places 0 කර 'Use 1000 separator' ක්ලික් කරන්න |
| D | B3:F11 කොටු පරාසය තෝරන්න |
| E | දකුණු ක්ලික් කර මෙනුවෙන් 'Format Cells' තෝරන්න |

(v) 2014 – 2020 සඳහා ඉහත අගයන් (B3:E9) සැසඳීමට තීරු (column) සහ වට (pie) ප්‍රස්තාර දෙකෙන් වඩාත් සුදුසු වන්නේ කුමක් ද?

(vi) B4 කොටුවේ =$B3+B2 සූත්‍රය ඇතුළත් කර ඇත. එම සූත්‍රය C5 කොටුවට පිටපත් කළ විට, C5 කොටුවේ ඇති සූත්‍රය ලියා දක්වන්න.`,
                markingHint:
                  "(i) =D3-E3 | (ii) =D8-E8 | (iii)(a) =MIN(B3:B9) (b) =MAX(C3:C9) | (iv) D, E, A, C, B | (v) තීරු (Column) | (vi) =$B4+C3",
              },
              {
                orderIndex: 4,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 4
රටවල් 12 ක 2010 – 2021 කාලසීමාවේ සූර්ය බලශක්ති උත්පාදනය පිළිබඳ සංඛ්‍යාලේඛන සහිත පැතුරුම්පතක කොටසක් පහත දැක්වේ.
|  | A | B | C | D | E | F | G | H | I | J | K | L | M | N | O |
| 1 | Solar electricity in years 2010-2021 (TWh) <td colspan=15/> |
| 2 | Country | 2010 | 2011 | 2012 | 2013 | 2014 | 2015 | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | Increase in 12 years | Increase in 2021 relative to 2020 |
| 3 | Australia | 0.39 | 1.39 | 2.33 | 3.48 | 4.01 | 5.02 | 6.21 | 8.07 | 9.91 | 14.9 | 23.85 | 28.04 | 27.65 | 4.19 |
| 4 | Bangladesh | 0.07 | 0.06 | 0.09 | 0.13 | 0.16 | 0.2 | 0.22 | 0.25 | 0.28 | 0.33 | 0.39 | 0.47 | 0.4 | 0.08 |
| 5 | China | 0.7 | 2.61 | 3.59 | 8.37 | 23.51 | 39.48 | 66.5 | 118 | 177 | 224 | 261.1 | 327 | 326.3 | 65.9 |
| 6 | Finland | 0 | 0.01 | 0.01 | 0.01 | 0.01 | 0.02 | 0.03 | 0.05 | 0.09 | 0.15 | 0.22 | 0.3 | 0.3 | 0.08 |
| 7 | Greece | 0.16 | 0.61 | 1.69 | 3.65 | 3.79 | 3.9 | 3.93 | 3.99 | 3.79 | 4.43 | 4.45 | 5.25 | 5.09 | 0.8 |
| 8 | India | 0.11 | 0.83 | 2.1 | 3.43 | 4.91 | 6.57 | 11.6 | 21.5 | 36.3 | 46.3 | 58.68 | 68.31 | 68.2 | 9.63 |
| 9 | Malaysia | 0 | 0 | 0.01 | 0.14 | 0.23 | 0.27 | 0.31 | 0.33 | 0.63 | 0.94 | 1.17 | 1.5 | 1.5 | 0.33 |
| 10 | Pakistan | 0.01 | 0.03 | 0.07 | 0.14 | 0.24 | 0.38 | 0.68 | 0.92 | 0.92 | 0.93 | 1.03 | 1.26 | 1.25 | 0.23 |
| 11 | Singapore | 0 | 0.01 | 0.02 | 0.02 | 0.04 | 0.07 | 0.15 | 0.17 | 0.24 | 0.41 | 0.5 | 0.67 | 0.67 | 0.17 |
| 12 | Sri Lanka | 0.02 | 0.02 | 0.02 | 0.02 | 0.03 | 0.03 | 0.05 | 0.11 | 0.23 | 0.36 | 0.44 | 0.54 | 0.52 | 0.1 |
| 13 | United Kingdom | 0.04 | 0.24 | 1.35 | 2.01 | 4.05 | 7.53 | 10.4 | 11.5 | 12.7 | 12.9 | 13.32 | 12.47 | 12.43 | -0.85 |
| 14 | Vietnam | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.1 | 5.25 | 10.86 | 25.77 | 25.76 | 14.91 |
| 15 | Lowest increase |  |  |  |  |  |  |  |  |  |  |  |  |  | -0.85 |
| 16 | Highest increase |  |  |  |  |  |  |  |  |  |  |  |  |  | 65.9 |
| 17 | Source: https://ourworldindata.org/renewable-energy <td colspan=15/> |

(i) වසර 12 ක සූර්ය බලශක්ති උත්පාදනයේ වැඩිවීම (Increase in 12 years) N තීරුවේ දැක්වේ. එය ගණනය කරන්නේ 2021 වසරේ අගයෙන් 2010 වසරේ අගය අඩු කිරීමෙනි. ඕස්ට්‍රේලියාවේ (Australia) වැඩිවීම ගණනය කිරීමට N3 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) අනෙකුත් රටවල වැඩිවීම ගණනය කිරීමට N3 කොටුවේ සූත්‍රය N4:N14 කොටු පරාසයට පිටපත් කරන ලදී. එවිට ශ්‍රී ලංකාව සඳහා වැඩිවීම ගණනය කරන N12 කොටුවෙහි ඇති සූත්‍රය ලියා දක්වන්න.

(iii) 2020 වසරට සාපේක්ෂව 2021 වසරේ සූර්ය බලශක්ති උත්පාදනයේ වැඩිවීම (Increase in 2021 relative to 2020) O තීරුවේ දැක්වේ.
    (a) අඩුම වැඩිවීම (lowest increase) ලබා ගැනීමට O15 කොටුවෙහි ලිවිය යුතු සූත්‍රය කුමක් ද?
    (b) වැඩිම වැඩිවීම (highest increase) ලබා ගැනීමට O16 කොටුවෙහි ලිවිය යුතු සූත්‍රය කුමක් ද?
    සටහන: සූත්‍ර ලිවීමේදී =function(cell1:cell2) ආකාරය භාවිත කරන්න.

(iv) ඕස්ට්‍රේලියාවේ වැඩිවීම, වැඩිම වැඩිවීමේ අගයේ (O16) ප්‍රතිශතයක් ලෙස P3 කොටුවෙහි =(O3/O16)*100 සූත්‍රයෙන් ගණනය කර ඇත. එම සූත්‍රය P4:P14 කොටු පරාසයට පිටපත් කළ විට නිවැරදි ප්‍රතිඵල ලැබීමට P3 කොටුවේ ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.

(v) 2021 වසරේ වැඩිවීම් සැසඳීමට රේඛා (line) සහ වට (pie) ප්‍රස්තාර අතරින් වඩාත් සුදුසු ප්‍රස්තාර වර්ගය කුමක් ද?`,
                markingHint:
                  "(i) =M3-B3 | (ii) =M12-B12 | (iii)(a) =MIN(O3:O14) (b) =MAX(O3:O14) | (iv) =(O3/$O$16)*100 | (v) රේඛා (Line)",
              },
              {
                orderIndex: 5,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 5
2018 වර්ෂයට අදාළ වාර්තා වූ මාර්ග අනතුරුවල සංඛ්‍යාලේඛන සමහරක් පහත පැතුරුම්පතේ කොටසක පෙන්වා ඇත.
|  | A | B | C | D | E |
| 1 | Accident Data for Year 2018 <td colspan=5/> |
| 2 |  | Type of Accident <td colspan=4/> |
| 3 | Vehicle Type | Fatal | Minor | Critical | Damages |
| 4 | Motor Cycles | 1,227 | 4,524 | 3,382 | 1,358 |
| 5 | Lorry | 344 | 1,022 | 843 | 1,668 |
| 6 | Dual Purpose Vehicle | 318 | 1,396 | 977 | 1,668 |
| 7 | Private Buses | 237 | 653 | 498 | 1,046 |
| 8 | Three - Wheelers | 365 | 2,496 | 1,354 | 1,728 |
| 9 | SLTB Buses | 62 | 232 | 189 | 269 |
| 10 | Motor Cars | 210 | 1,486 | 952 | 3,036 |
| 11 | Cycle | 42 | 108 | 71 | 62 |
| 12 |  |  |  |  |  |
| 13 | Total -Accidents | 2,805 | 11,917 | 8,266 | 10,835 |
| 14 | Lowest value-Critical |  |  | 71 |  |
| 15 | Highest value-Accidents | 4,524 |  |  |  |
| 16 |  |  |  |  |  |

(a) මාරක (fatal) අනතුරුවලට ලක් වූ වාහන සංඛ්‍යාවේ මුළු එකතුව B13 කොටුවෙහි ලබා ගැනීම සඳහා =function(cell1:cell2) ආකාරයෙන් එහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(b) B13 කොටුවෙහි ඇතුළත් කරන ලද සූත්‍රය, C13:E13 කොටු පරාසයට පිටපත් කළේ යැයි සිතන්න. එවිට D13 කොටුවෙහි දැක්වෙන සූත්‍රය ලියා දක්වන්න.

(c) ඉතා බරපතල (critical) කාණ්ඩයේ අනතුරුවල වාර්තා වී ඇති අවම අගය D14 කොටුවෙහි ලබා ගැනීමට එහි ඇතුළත් කළ යුතු සූත්‍රය =function(cell3:cell4) ආකාරයෙන් ලියා දක්වන්න.

(d) ඕනෑම අනතුරක ඉහළම අගය B15 කොටුවෙහි ලබා ගැනීමට ලිවිය යුතු සූත්‍රය සඳහා අදාළ කොටු පරාසය (cell5:cell6) ආකාරයෙන් ලියා දක්වන්න.

(e) පහත දැක්වෙන අවස්ථාවන්ට ගැලපෙන, පැතුරුම්පතේ ඇති වඩාත්ම යෝග්‍ය ප්‍රස්තාර වර්ගය දී ඇති ප්‍රස්තාර ලැයිස්තුවෙන් තෝරා ලියන්න:
    (1) සෑම වාහන වර්ගයකම සිදු වූ අනතුරු වර්ග සංඛ්‍යාව එකම ප්‍රස්තාරයක පෙන්වීම සඳහා
        (1) කොටස සඳහා ප්‍රස්තාර ලැයිස්තුව: {වර්ගඵල (area), ස්ථම්භ (bar), වට (pie), විසිරි (scatter)}
    (2) එක් එක් වාහන වර්ගයේ මාරක අනතුරු සංඛ්‍යාව දැක්වීම සඳහා
        (2) කොටස සඳහා ප්‍රස්තාර ලැයිස්තුව: {වර්ගඵල (area), රේඛා (line), වට (pie), විසිරි (scatter)}`,
                markingHint:
                  "(a) =SUM(B4:B11) | (b) =SUM(D4:D11) | (c) =MIN(D4:D11) | (d) B4:E11 | (e)(1) ස්ථම්භ (bar) (2) වට (pie)",
              },
              {
                orderIndex: 6,
                type: "ESSAY",
                maxMarks: 10,
                prompt: `ප්‍රශ්නය 6
වැඩිම ශතක (100s) ලබා ගත් ටෙස්ට් ක්‍රිකට් ක්‍රීඩකයන්ගේ සංඛ්‍යාලේඛන කිහිපයක් පහත පැතුරුම්පතේ කොටසක පෙන්වා ඇත.
|  | A | B | C | D | E | F | G | H | I | J | K |
| 1 | Most Centuries (100s) Scored by Cricket Players <td colspan=11/> |
| 2 | Player | Years | Matches | Innings | Not Outs | Runs | Highest score | Average | Centuries (100s) | Fifties (50s) | Ducks (zeros) |
| 3 | SR Tendulkar | 1989-2013 | 200 | 329 | 33 | 15921 | 248* |  | 51 | 68 | 14 |
| 4 | JH Kallis | 1995-2013 | 166 | 280 | 40 | 13289 | 224 |  | 45 | 58 | 16 |
| 5 | RT Ponting | 1995-2012 | 168 | 287 | 29 | 13378 | 257 |  | 41 | 62 | 17 |
| 6 | KC Sangakkara | 2000-2015 | 134 | 233 | 17 | 12400 | 319 |  | 38 | 52 | 11 |
| 7 | R Dravid | 1996-2012 | 164 | 286 | 32 | 13288 | 270 |  | 36 | 63 | 8 |
| 8 | Younis Khan | 2000-2017 | 118 | 213 | 19 | 10099 | 313 |  | 34 | 33 | 15 |
| 9 | SM Gavaskar | 1971-1987 | 125 | 214 | 16 | 10122 | 236* |  | 34 | 45 | 12 |
| 10 | DC Lara | 1990-2006 | 131 | 232 | 6 | 11953 | 400* |  | 34 | 48 | 17 |
| 11 | DPMD Jayawardene | 1997-2014 | 149 | 252 | 15 | 11814 | 374 |  | 34 | 50 | 15 |
| 12 | AN Cook | 2006-2018 | 161 | 291 | 16 | 12472 | 294 |  | 33 | 57 | 9 |
| 13 | SR Waugh | 1985-2004 | 168 | 260 | 46 | 10927 | 200 |  | 32 | 50 | 17 |
| 14 | ML Hayden | 1994-2009 | 103 | 184 | 14 | 8625 | 380 |  | 30 | 29 | 13 |
| 15 | S Chanderpaul | 1994-2015 | 164 | 280 | 49 | 11867 | 203* |  | 30 | 66 | 15 |
| 16 | DG Bradman | 1928-1948 | 52 | 80 | 10 | 6996 | 334 |  | 29 | 13 | 7 |
| 17 | MJ Clarke | 2004-2015 | 115 | 198 | 22 | 8643 | 329* |  | 28 | 27 | 13 |
| 18 | ? | ? | ? | ? | ? | ? | ? |  | ? | ? | ? |
| 19 | SPD Smith | 2010-2021 | 77 | 139 | 17 | 7540 | 239 |  | 27 | 31 | 5 |
| 20 | V Kohli | 2011-2021 | 97 | 167 | 10 | 7318 | 254* |  | 27 | 31 | 5 |
| 21 | GC Smith | 2002-2014 | 107 | 205 | 13 | 9265 | 277 |  | 27 | 38 | 11 |
| 22 | AR Border | 1978-1994 | 156 | 265 | 44 | 11174 | 205 |  | 27 | 63 | 11 |
| 23 | Source: https://stats.espncricinfo.com/ <td colspan=11/> |
| 24 | Highest Average <td colspan=7/> |  |  |  |  |

(i) ඉහත පැතුරුම්පතේ ක්‍රීඩකයෙකුගේ සාමාන්‍යය (Average) H තීරුවේ ගණනය කරනු ලබන්නේ (Runs)/(Innings–Not Outs) ලෙසයි. SR තෙන්ඩුල්කර් (SR Tendulkar) ගේ සාමාන්‍යය ලබා ගැනීමට H3 කොටුවෙහි ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.

(ii) H3 කොටුවෙහි ඇතුළත් කළ සූත්‍රය H4:H22 කොටු පරාසයට පිටපත් කළ විට, H5 කොටුවෙහි ඇති සූත්‍රය ලියා දක්වන්න.

(iii) H තීරුවේ සාමාන්‍ය අගයන් දශමස්ථාන දෙකකට පෙන්වීම සඳහා කළ යුතු දේ ලියා දක්වන්න.

(iv) වැඩිම සාමාන්‍යය (Highest Average) H24 කොටුවෙහි ලබා ගැනීමට එහි ඇතුළත් කළ යුතු සූත්‍රය =function(cell1:cell2) ආකාරයෙන් ලියා දක්වන්න.

(v) පහත අවස්ථාවන්ට ගැලපෙන, පැතුරුම්පතේ ඇති වඩාත්ම යෝග්‍ය ප්‍රස්තාර වර්ගය දී ඇති ප්‍රස්තාර ලැයිස්තුවෙන් තෝරා ලියන්න.
    (a) SR තෙන්ඩුල්කර් (SR Tendulkar) විසින් ලබා ගත් ශතක, පනස් සහ ශුන්‍ය (ducks) සංඛ්‍යා පෙන්වීම සඳහා
        (a) සඳහා ප්‍රස්තාර ලැයිස්තුව: {වට (pie), රේඛා (line), විසිරි (scatter), වර්ගඵල (area)}
    (b) සියලුම ක්‍රීඩකයන් ලබා ගත් ශතක ප්‍රමාණය සංසන්දනය කිරීම සඳහා
        (b) සඳහා ප්‍රස්තාර ලැයිස්තුව: {වර්ගඵල (area), වට (pie), ස්ථම්භ (bar), විසිරි (scatter)}

සටහන:
| Player | ක්‍රීඩකයා |
| Innings | ඉනිම |
| Not Outs | නොදැමුණු ඉනිම |
| Runs | ලකුණු |
| Average | සාමාන්‍ය |
| Centuries (100s) | ශතක |
| Fifties (50s) | පනස් |
| Ducks (zeros) | ශුන්‍ය |`,
                markingHint:
                  "(i) =F3/(D3-E3) | (ii) =F5/(D5-E5) | (iii) H3:H22 තෝරා -> Format Cells -> Number -> Decimal places 2 -> OK | (iv) =MAX(H3:H22) | (v)(a) වට (pie) (b) ස්ථම්භ (bar)",
              },
            ],
          },
        },
      });
    }

    const existing = await prisma.paper.findFirst({
      where: { title: EXCEL_PAPER_TITLE },
      select: { id: true },
    });

    if (existing) {
      checkedInMemory = true;
      return;
    }

    await prisma.paper.create({
      data: {
        title: EXCEL_PAPER_TITLE,
        subject: "O/L ICT — Excel",
        description:
          "2020 සිට 2025 දක්වා O/L ICT පසුගිය විභාග ප්‍රශ්න පත්‍රවල විද්‍යුත් පැතුරුම්පත් (Spreadsheets / Excel) Essay ප්‍රශ්න 6ම එක්ක හදපු සම්පූර්ණ ප්‍රශ්න පත්‍රය. උත්තර එතනම type කරන්න හෝ Image/PDF විදියට upload කරන්න.",
        durationMinutes: 90,
        status: "PUBLISHED",
        sourceImages: JSON.stringify([
          "/images/papers/ol-ict-excel/q1-electricity.jpg",
          "/images/papers/ol-ict-excel/q2-workshop.jpg",
          "/images/papers/ol-ict-excel/q3-ict-adoption.jpg",
          "/images/papers/ol-ict-excel/q4-solar.jpg",
          "/images/papers/ol-ict-excel/q5-accidents.jpg",
          "/images/papers/ol-ict-excel/q6-cricket.jpg",
        ]),
        questions: {
          create: [
            {
              orderIndex: 1,
              type: "ESSAY",
              referenceImage: "/images/papers/ol-ict-excel/q1-electricity.jpg",
              maxMarks: 10,
              prompt: `1. එක් ප්‍රදේශයක විවිධ නිවැසියන්ගේ මාසික විදුලි බිල ගණනය කිරීමට පහත පැතුරුම්පත භාවිත වේ. (MONTHLY ELECTRICITY BILL CALCULATOR)

(i) Total Bill (Rs.) = Units Used (kWh) × Cost per Unit (Rs.) නම්, Household No. 0003990 සඳහා මුළු බිල (Total Bill) ගණනය කිරීමට E5 කෝෂයට ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න. එම සූත්‍රය අනිත් නිවැසියන්ගේ බිල් ගණනය කිරීම සඳහා අදාළ කෝෂවලට (E6 සිට E10 තෙක්) පිටපත් කිරීමට අවශ්‍ය බව ද සලකන්න.

(ii) පහත එක එකක් සඳහා ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.
    (a) මුළු විදුලි පරිභෝජනය (total electricity consumption) ඒකකවලින් E12 කෝෂයේ ශ්‍රිතයක් භාවිතයෙන් දැක්වීමට
    (b) සාමාන්‍ය විදුලි පරිභෝජනය (average electricity consumption) ඒකකවලින් E13 කෝෂයේ ශ්‍රිතයක් භාවිතයෙන් දැක්වීමට

(iii) රූපයේ ලේබල 1 සිට 11 තෙක් පෙන්වා ඇත්තේ පැතුරුම්පත් මෘදුකාංගයක ඇති ආකෘතිකරණ තේරීම් සමහරකි. ඉහත පැතුරුම්පතේ පහත කෝෂ ආකෘතිකරණය කිරීමට යොදා ගන්නට ඇති ආකෘතිකරණ තේරීම්වල ලේබල ලියා දක්වන්න.
    (a) A1    (b) C4    (c) D5    (d) E5

(iv) එක් එක් නිවැසියා විසින් භාවිත කළ විදුලි ඒකක (Units Used) ගණන දඬු ප්‍රස්තාරයක පෙන්වීමට අවශ්‍ය වේ. එම ප්‍රස්තාරය සඳහා භාවිත කළ යුතු දත්ත පරාසය ලියා දක්වන්න.

(v) =C5*2+D$5+$F5 සූත්‍රය B15 කෝෂයට වැරදීමකින් ඇතුළත් කර ඇතැයි සිතන්න. එම සූත්‍රය C15 කෝෂයට සහ B16 කෝෂයට පිටපත් කළ විට කෙසේ වෙනස් වේ ද?

(vi) C15 කෝෂයේ =C6 / (C7+C9) / C5 * C8 - C10*C9 සූත්‍රයත්, C16 කෝෂයේ =COUNT(C5:C10, E5:E10) සූත්‍රයත් පිළිවෙළින් ඇතුළත් කළ විට C15 සහ C16 කෝෂවල කුමන අගයයන් දිස්වේ ද?`,
              markingHint:
                "(i) =C5*$C$3 (or =C5*C$3) | (ii)(a) =SUM(C5:C10) (b) =AVERAGE(C5:C10) | (iii)(a) 7 (b) 6 (c) 8 (d) 9, 10 | (iv) B4:C10 (or B5:C10) | (v) C15: =D5*2+E$5+$F5, B16: =C6*2+D$5+$F6 | (vi) C15: 10, C16: 12",
            },
            {
              orderIndex: 2,
              type: "ESSAY",
              referenceImage: "/images/papers/ol-ict-excel/q2-workshop.jpg",
              maxMarks: 10,
              prompt: `2. පාසල් වැඩමුළුවක ආදායම් (Income) සහ වියදම් (Expenses) පහත පැතුරුම්පතෙහි දැක්වේ. (Workshop Budget - 2025)

(i) ලියාපදිංචි ගාස්තුවේ (Registration Fee) මුළු එකතුව (Total Amount) ගණනය කිරීමට E8 කෝෂයට ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) පහත එක එකක් සඳහා ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.
    (a) මුළු ආදායම (Total Income) E11 කෝෂයේ දැක්වීමට
    (b) මුළු වියදම (Total Expenses) E19 කෝෂයේ දැක්වීමට

(iii) ශුද්ධ ආදායම (Net Income) යනු මුළු ආදායමෙන් (Total Income), මුළු වියදම (Total Expenses) අඩු කිරීමෙන් ලැබෙන අගය යැයි සලකා E20 කෝෂයේ ශුද්ධ ආදායම දැක්වීමට එහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(iv) සහභාගීවන්නන්ගේ ගණන (No of participants) එනම් 200, C8, C13, C14 සහ C15 කෝෂවල නැවත නැවත දැක්වේ. 200 වෙනුවට එම කෝෂවලට ඇතුළත් කිරීමට වඩාත් සුදුසු සූත්‍රය ලියා දක්වන්න.

(v) පහත දැක්වෙන කෝෂවලට යොදවා ඇති ආකෘතිකරණ (formatting) ප්‍රවර්ගවල අංක සහ තෝරාගැනීම් (options) ඇතොත් ඒවායේ අංක දී ඇති ලැයිස්තුවෙන් තෝරා ලියන්න.
    (a) E4    (b) E20
    ලැයිස්තුව : {1 - Date, 2 - Decimal Places, 3 - Number, 4 - Percentage, 5 - Thousands separator, 6 - Time}

(vi) පහත එක එකක් සඳහා තීරු (column) සහ වට (pie) ප්‍රස්තාර අතුරෙන් කුමක් වඩාත් යෝග්‍ය වේ ද?
    (a) ආදායම් (Income) සහ වියදම් (Expenses) හි විවිධ කොටස්වල මුළු එකතුව (Total Amount) දැක්වීමට
    (b) ආදායම් (Income) හි විවිධ කොටස්වල මුළු එකතුව ප්‍රතිශත ලෙස දැක්වීමට

(vii) වැරදීමකින් C20 කෝෂයේ පහත දැක්වෙන සූත්‍රය ඇතුළත් වුවහොත් එහි කුමක් දිස්වේ ද?
    = C17 ^ C9/2 - (180 - C10*3)`,
              markingHint:
                "(i) =C8*D8 | (ii)(a) =SUM(E8:E10) (b) =SUM(E13:E18) | (iii) =E11-E19 | (iv) =$B$4 (or =B4) | (v)(a) 1 (b) 3, 2, 5 | (vi)(a) තීරු (Column) (b) වට (Pie) | (vii) 20",
            },
            {
              orderIndex: 3,
              type: "ESSAY",
              referenceImage: "/images/papers/ol-ict-excel/q3-ict-adoption.jpg",
              maxMarks: 10,
              prompt: `3. ශ්‍රී ලංකාවේ ICT භාවිතයේ 2014 – 2020 කාලසීමාවට අදාළ සංඛ්‍යාලේඛන සමහරක් පහත පැතුරුම්පතෙහි දැක්වේ. (ICT Adoption of Sri Lanka in 2014–2020)

(i) F තීරුව යොදාගැනෙන්නේ ජංගම දුරකථන දායකත්ව (Mobile cellular subscriptions) සහ අන්තර්ජාලය භාවිත කරන්නන්ගේ ගණන (Number of Internet users) අතර වෙනස ගණනය කිරීම සඳහායි. 2014 වසරට අදාළ අගය, E තීරුවේ අදාළ අගය D තීරුවේ අදාළ අගයෙන් අඩු කිරීමෙන් ගණනය කෙරේ. ප්‍රතිඵලය දැක්වීමට F3 කෝෂයට ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) 2015 – 2020 කාලසීමාවට අදාළ ජංගම දුරකථන දායකත්ව සහ අන්තර්ජාලය භාවිත කරන්නන්ගේ ගණන අතර වෙනස්කම් ලබාගැනීමට F3 කෝෂයට ඇතුළත් කරන ලද සූත්‍රය F4:F9 කෝෂ පරාසයට පිටපත් කළේ යැයි සිතන්න. එවිට 2019 වසරට අදාළ වෙනස දැක්වෙන සූත්‍රය (F8 කෝෂය) ලියා දක්වන්න.

(iii)
    (a) ස්ථාවර දුරකථන දායකත්ව (Fixed telephone subscriptions) වල අඩුම අගය ලබාගැනීමට B10 කෝෂයේ ලිවිය යුතු සූත්‍රය කුමක් ද?
    (b) ස්ථාවර පුළුල් කලාප දායකත්ව (Fixed broadband subscriptions) වල වැඩිම අගය ලබාගැනීමට C11 කෝෂයේ ලිවිය යුතු සූත්‍රය කුමක් ද?

(iv) B3:F11 කෝෂ පරාසයේ සංඛ්‍යා, කොමා යොදමින් 1000 වෙන්කිරීම්වලට හැඩසව් කිරීම සඳහා පහත පියවරයන්හි ලේබල නිවැරදි අනුපිළිවෙළට ලියා දක්වන්න.
    A - 'Number' පටිත්ත (Tab) තෝරා ඒ යටතේ ඇති 'Number' තෝරන්න
    B - 'OK' ක්ලික් කරන්න
    C - Decimal places 0 කර 'Use 1000 separator' ක්ලික් කරන්න
    D - B3:F11 කෝෂ පරාසය තෝරන්න
    E - දකුණු මූසික බොත්තම ඔබා 'Format Cells' තෝරන්න

(v) 2014 – 2020 කාලසීමාව සඳහා වර්ග හතරට අයත් අගයන් (B3:E9) සැසඳීමට තීරු (column) සහ වට (pie) ප්‍රස්තාර අතුරෙන් කුමක් වඩාත් යෝග්‍ය වේ ද?

(vi) වෙනත් පැතුරුම්පතක, B4 කෝෂයේ =$B3+B2 සූත්‍රය ඇතැයි උපකල්පනය කරන්න. එම සූත්‍රය C5 කෝෂයට පිටපත් කළේ නම්, C5 කෝෂයේ දිස්වන සූත්‍රය ලියා දක්වන්න.`,
              markingHint:
                "(i) =D3-E3 | (ii) =D8-E8 | (iii)(a) =MIN(B3:B9) (b) =MAX(C3:C9) | (iv) D, E, A, C, B | (v) තීරු (Column) | (vi) =$B4+C3",
            },
            {
              orderIndex: 4,
              type: "ESSAY",
              referenceImage: "/images/papers/ol-ict-excel/q4-solar.jpg",
              maxMarks: 10,
              prompt: `4. තෝරාගත් රටවල් 12 ක 2010 – 2021 කාලසීමාවේදී සූර්ය බලශක්ති උත්පාදනයට අදාළ සංඛ්‍යා ලේඛන සමහරක් පහත පැතුරුම්පතෙහි දැක්වේ. (Solar electricity in years 2010–2021 (TWh))

(i) වසර 12 කදී සූර්ය බලශක්ති උත්පාදනයේ වැඩිවීම (Increase in 12 years) N තීරුවේ දැක්වේ. එය ගණනය කෙරෙනුයේ 2010 සඳහා අගය 2021 සඳහා අගයෙන් අඩු කිරීමෙනි. වසර 12 සඳහා ඕස්ට්‍රේලියාවට (Australia) අදාළ වැඩිවීම දැක්වීමට N3 කෝෂයට ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) අනෙකුත් රටවලට අදාළ වැඩිවීමේ අගයන් දැක්වීමට N3 කෝෂයට ඇතුළත් කරන ලද සූත්‍රය, N4:N14 කෝෂ පරාසයට පිටපත් කළේ යැයි සිතන්න. එවිට ශ්‍රී ලංකාවට අදාළ වැඩිවීමේ අගය දැක්වෙන සූත්‍රය (N12 කෝෂය) ලියා දක්වන්න.

(iii) 2020 ට සාපේක්ෂව 2021 දී සූර්ය බලශක්ති උත්පාදනයේ වැඩිවීම (Increase in 2021 relative to 2020) පෙන්වීමට O තීරුව භාවිත කරයි.
    (a) අඩුම වැඩිවීමේ අගය (lowest increase) පෙන්වීමට O15 කෝෂයේ ලිවිය යුතු සූත්‍රය කුමක් ද?
    (b) වැඩිම වැඩිවීමේ අගය (highest increase) පෙන්වීමට O16 කෝෂයේ ලිවිය යුතු සූත්‍රය කුමක් ද?
    (සටහන: ඉහත සූත්‍ර =ශ්‍රිතය(කෝෂය1:කෝෂය2) ආකාරයට ලිවිය යුතුයි.)

(iv) ඕස්ට්‍රේලියාවේ වැඩිවීම සහ වැඩිම වැඩිවීම අතර අනුපාතය දැක්වීමට P3 (පෙන්වා නැති) කෝෂයේ =(O3/O16)*100 සූත්‍රය ඇතුළත් කළේ යැයි සිතන්න. එනමුත් එම සූත්‍රය, අනෙක් රටවල් සඳහා අනුපාතයන් දැක්වීමට P4:P14 කෝෂ පරාසයට පිටපත් කිරීමට සුදුසු නොවේ. එම අවශ්‍යතාව සපුරාලීම සඳහා P3 කෝෂයට ඇතුළත් කළ යුතු නිවැරදි සූත්‍රය ලියා දක්වන්න.

(v) මෙම රටවල 2010–2021 කාලසීමාවේ සූර්ය බලශක්ති උත්පාදනයේ වෙනස්වීම් සැසඳීමට රේඛා (line) සහ වට (pie) ප්‍රස්තාර අතුරෙන් කුමක් වඩාත් යෝග්‍ය වේ ද? ඔබගේ පිළිතුර කෙටියෙන් සාධාරණීකරණය කරන්න.`,
              markingHint:
                "(i) =M3-B3 | (ii) =M12-B12 | (iii)(a) =MIN(O3:O14) (b) =MAX(O3:O14) | (iv) =(O3/$O$16)*100 (or =(O3/O$16)*100) | (v) රේඛා (Line) — කාලයත් සමඟ සිදුවන වෙනස්වීම්/ප්‍රවණතා සැසඳීමට සුදුසු නිසා.",
            },
            {
              orderIndex: 5,
              type: "ESSAY",
              referenceImage: "/images/papers/ol-ict-excel/q5-accidents.jpg",
              maxMarks: 10,
              prompt: `5. 2018 වර්ෂයට අදාළ වාර්තා වූ මාර්ග අනතුරුවල සංඛ්‍යා ලේඛන සමහරක් පහත පැතුරුම්පත් කොටසේ පෙන්වා ඇත. (Accident Data for Year 2018)

(a) මාරක (fatal) අනතුරුවලට ලක් වූ වාහන සංඛ්‍යාවේ මුළු එකතුව B13 කෝෂයේදී ලබාගැනීම සඳහා =function(cell1:cell2) ආකාරයට එහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(b) B13 කෝෂයට ඇතුළත් කරන ලද සූත්‍රය, C13:E13 කෝෂ පරාසයට පිටපත් කළේ යැයි සිතන්න. එවිට D13 කෝෂයේ දැක්වෙන සූත්‍රය ලියා දක්වන්න.

(c) ඉතා බරපතල (critical) කාණ්ඩයේ අනතුරුවල වාර්තා වී ඇති අවම අගය D14 කෝෂයේදී ලබාගැනීමට එහි ඇතුළත් කළ යුතු සූත්‍රය =function(cell3:cell4) ආකාරයට ලියා දක්වන්න.

(d) ඕනෑම අනතුරක ඉහළම අගය B15 කෝෂයෙහි ලබාගැනීමට ලිවිය යුතු සූත්‍රය සඳහා අදාළ කෝෂ පරාසය (cell5:cell6) ආකාරයට ලියා දක්වන්න.

(e) පහත දක්වා ඇති අවස්ථාවන්ට ගැළපෙන, පැතුරුම්පත්වල ඇති වඩාත්ම යෝග්‍යතම ප්‍රස්තාර වර්ගය දී ඇති ප්‍රස්තාර ලැයිස්තුවෙන් තෝරා ලියන්න:
    (1) සෑම වාහන වර්ගයකම සිදු වූ අනතුරු වර්ග සංසන්දනාත්මකව එකම ප්‍රස්තාරයේ පෙන්වීම සඳහා
        ලැයිස්තුව : {වර්ගඵල (area), ස්ථම්භ (bar), වට (pie), විසිරි (scatter)}
    (2) එක් එක් වාහන වර්ගවල මාරක අනතුරු සංඛ්‍යාව දැක්වීම සඳහා
        ලැයිස්තුව : {වර්ගඵල (area), රේඛීය (line), වට (pie), විසිරි (scatter)}`,
              markingHint:
                "(a) =SUM(B4:B11) | (b) =SUM(D4:D11) | (c) =MIN(D4:D11) | (d) B4:E11 | (e)(1) ස්ථම්භ (bar) (2) වට (pie)",
            },
            {
              orderIndex: 6,
              type: "ESSAY",
              referenceImage: "/images/papers/ol-ict-excel/q6-cricket.jpg",
              maxMarks: 10,
              prompt: `6. වැඩිම ශතකලාභී ටෙස්ට් ක්‍රිකට් ක්‍රීඩකයන්ගේ සංඛ්‍යා ලේඛන කිහිපයක් පහත සඳහන් පැතුරුම්පත් කොටසෙහි පෙන්වා ඇත. (Most Centuries (100s) Scored by Cricket Players)

(i) සෑම ක්‍රීඩකයකුගේම පිතිකරණයේ සාමාන්‍යය (Average) දැක්වීමට H තීරුව භාවිත කරයි. ක්‍රීඩකයකු සඳහා මෙම සාමාන්‍යය ගණනය කරනු ලබන සූත්‍රය වන්නේ =(Runs)/(Innings-Not Outs) යන්න ය. SR තෙන්ඩුල්කාර්ගේ (SR Tendulkar) සාමාන්‍යය ලබාගැනීමට H3 කෝෂයේ ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.

(ii) H3 කෝෂය වෙත ඇතුළත් කළ සූත්‍රය, H4:H22 කෝෂ පරාසයට පිටපත් කළේ යැයි සිතන්න. එවිට H22 කෝෂයේ දැක්වෙන සූත්‍රය ලියා දක්වන්න.

(iii) H තීරුවේ දැක්වෙන සාමාන්‍ය අගයයන් දශමස්ථාන දෙකකින් පෙන්වීමට ගතයුතු පියවර ලියා දක්වන්න.

(iv) වැඩිම සාමාන්‍යය (Highest Average) H24 කෝෂයේ දී සොයාගැනීමට එහි ඇතුළත් කළ යුතු සූත්‍රය =ශ්‍රිතය(කෝෂය1:කෝෂය2) ආකාරයට ලියා දක්වන්න.

(v) පහත දක්වා ඇති අවස්ථාවන්ට ගැළපෙන, පැතුරුම්පත්වල ඇති වඩාත් යෝග්‍යතම ප්‍රස්තාර වර්ගය දී ඇති ප්‍රස්තාර ලැයිස්තුවෙන් තෝරා ලියන්න.
    (a) SR තෙන්ඩුල්කාර් (SR Tendulkar) විසින් ලබාගත් ශතක, පනහේ ඒවා සහ ශුන්‍යයන් (ducks) පෙන්වීම සඳහා
        ලැයිස්තුව : {වට (pie), රේඛීය (line), විසිරි (scatter), වර්ගඵල (area)}
    (b) සියලු ක්‍රීඩකයින් ලබාගත් ශතක, පනහේ ඒවා සහ ශුන්‍යයන් සංසන්දනාත්මකව එකම ප්‍රස්තාරයේ පෙන්වීම සඳහා
        ලැයිස්තුව : {වර්ගඵල (area), වට (pie), ස්ථම්භ (bar), විසිරි (scatter)}`,
              markingHint:
                "(i) =F3/(D3-E3) | (ii) =F22/(D22-E22) | (iii) H3:H22 තෝරා -> Format Cells -> Number -> Decimal places: 2 -> OK | (iv) =MAX(H3:H22) | (v)(a) වට (pie) (b) ස්ථම්භ (bar)",
            },
          ],
        },
      },
    });

    checkedInMemory = true;
  } catch (err) {
    console.error("ensureOfficialPapers warning:", err);
  }
}
