import { prisma } from "./prisma";

const EXCEL_PAPER_TITLE =
  "O/L ICT (2020–2025) — විද්‍යුත් පැතුරුම්පත් (Excel) Essay Paper";

const OFFICIAL_EXCEL_QUESTIONS = [
  {
    orderIndex: 1,
    type: "ESSAY",
    referenceImage: "/images/papers/ol-ict-excel/q1-electricity.jpg",
    maxMarks: 10,
    prompt: `ප්‍රශ්නය 1
එක් ප්‍රදේශයක විවිධ නිවාසවල මාසික විදුලි බිල ගණනය කිරීමට සකස් කරන ලද පැතුරුම්පතක කොටසක් ඉහත රූපයේ දැක්වේ. (MONTHLY ELECTRICITY BILL CALCULATOR)

(i) Total Bill (Rs.) = Units Used (kWh) × Cost per Unit (Rs.) ලෙස ගණනය කෙරේ. Household No. 0003990 හි මුළු බිල (Total Bill) ගණනය කිරීමට E5 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න. එම සූත්‍රය E6 සිට E10 තෙක් පිටපත් කළ විට අනෙකුත් නිවාසවල බිල් නිවැරදිව ගණනය විය යුතුය.

(ii) පහත එක් එක් අවස්ථාව සඳහා ලිවිය යුතු සූත්‍ර ලියා දක්වන්න.
    (a) මුළු විදුලි පරිභෝජනය (total electricity consumption) ලබා ගැනීමට E12 කොටුවේ ලියනු ලැබිය යුතු සූත්‍රය.
    (b) සාමාන්‍ය විදුලි පරිභෝජනය (average electricity consumption) ලබා ගැනීමට E13 කොටුවේ ලියනු ලැබිය යුතු සූත්‍රය.

(iii) රූපයේ 1 සිට 11 තෙක් අංක දක්වා ඇත්තේ පැතුරුම්පත් මෘදුකාංගයක ඇති ආකෘතිකරණ (formatting) බොත්තම් ය. ඉහත පැතුරුම්පතේ පහත සඳහන් කොටුවල දක්වා ඇති ආකෘතිකරණය ලබා ගැනීමට භාවිත කළ යුතු බොත්තම්වල අංක ලියා දක්වන්න.
    [ 1 | 2 | 3 | Wrap Text (6) | General ]
    [ 4 | 5 | Merge & Center (7) | $ (8) | % (9) | , (10) | .00 (11) ]
    (a) A1        (b) C4        (c) D5        (d) E5

(iv) එක් එක් නිවාසය විසින් භාවිත කරන ලද ඒකක ප්‍රමාණය (Units Used), මුළු පරිභෝජනයට සාපේක්ෂව ප්‍රතිශතයක් (Percentage of Units) ලෙස ලබා ගැනීමට D5 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න. එම සූත්‍රය D6 සිට D10 තෙක් පිටපත් කළ විට නිවැරදි අගයන් ලැබිය යුතුය.

(v) =C5*2+D$5+$F5 සූත්‍රය B15 කොටුවෙහි ඇතුළත් කර ඇත. එම සූත්‍රය B16 කොටුවට පිටපත් කළ විට, B16 කොටුවේ ලැබෙන සූත්‍රය ලියා දක්වන්න.

(vi) C15 කොටුවේ =C6/(C7*C9)/C5*C8-C10^C9 සූත්‍රය ද, C16 කොටුවේ =COUNT(C5:C10,E5:E10) සූත්‍රය ද ඇතුළත් කර ඇත. C15 සහ C16 කොටුවල ලැබෙන අගයන් ලියා දක්වන්න.`,
    markingHint:
      "(i) =C5*$C$3 (or =C5*C$3) | (ii)(a) =SUM(C5:C10) (b) =AVERAGE(C5:C10) | (iii)(a) 7 (b) 6 (c) 9 (d) 10, 11 | (iv) =C5/$E$12 (or =C5/E$12) | (v) =C6*2+D$5+$F6 | (vi) C15: #DIV/0! (C7*C9=0), C16: 12",
  },
  {
    orderIndex: 2,
    type: "ESSAY",
    referenceImage: "/images/papers/ol-ict-excel/q2-workshop.jpg",
    maxMarks: 10,
    prompt: `ප්‍රශ්නය 2
පාසල් වැඩමුළුවක ආදායම් (Income) සහ වියදම් (Expenses) ඉහත පැතුරුම්පතෙහි දැක්වේ. (Workshop Budget - 2025)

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
    referenceImage: "/images/papers/ol-ict-excel/q3-ict-adoption.jpg",
    maxMarks: 10,
    prompt: `ප්‍රශ්නය 3
ශ්‍රී ලංකාවේ ICT භාවිතය 2014 – 2020 කාලසීමාවට අදාළ සංඛ්‍යාලේඛන සහිත පැතුරුම්පතෙහි කොටසක් ඉහත දැක්වේ. (ICT Adoption of Srilanka in 2014-2020)

(i) F තීරුවේ දැක්වෙන්නේ ජංගම දුරකථන (Mobile cellular subscriptions) සහ අන්තර්ජාල භාවිත කරන්නන්ගේ (Number of Internet users) ගණන අතර වෙනසයි. 2014 වසරට අදාළ අගය D සහ E තීරුවල අගයන් අඩු කිරීමෙන් ගණනය කෙරේ. ප්‍රතිඵලය ලබා ගැනීමට F3 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) 2015 – 2020 කාලසීමාවට අදාළ අගයන් ලබා ගැනීම සඳහා F3 කොටුවේ ඇතුළත් කළ සූත්‍රය F4:F9 කොටු පරාසයට පිටපත් කරන ලදී. එවිට 2019 වසරට අදාළ F8 කොටුවේ ඇති සූත්‍රය ලියා දක්වන්න.

(iii) (a) ස්ථාවර දුරකථන (Fixed telephone subscriptions) වල අඩුම අගය ලබා ගැනීමට B10 කොටුවේ ලිවිය යුතු සූත්‍රය කුමක් ද?
      (b) ස්ථාවර බ්‍රෝඩ්බෑන්ඩ් (Fixed broadband subscriptions) වල වැඩිම අගය ලබා ගැනීමට C11 කොටුවේ ලිවිය යුතු සූත්‍රය කුමක් ද?

(iv) B3:F11 කොටු පරාසයේ අගයන් ඉලක්කම් 1000 වෙන් කර දශමස්ථාන රහිතව පෙන්වීම සඳහා පහත පියවර නිවැරදි අනුපිළිවෙලට ලියා දක්වන්න.
    A - 'Number' ටැබය (Tab) තෝරා ඊට යටතේ ඇති 'Number' තෝරන්න
    B - 'OK' ක්ලික් කරන්න
    C - Decimal places 0 කර 'Use 1000 separator' ක්ලික් කරන්න
    D - B3:F11 කොටු පරාසය තෝරන්න
    E - දකුණු ක්ලික් කර මෙනුවෙන් 'Format Cells' තෝරන්න

(v) 2014 – 2020 සඳහා ඉහත අගයන් (B3:E9) සැසඳීමට තීරු (column) සහ වට (pie) ප්‍රස්තාර දෙකෙන් වඩාත් සුදුසු වන්නේ කුමක් ද?

(vi) B4 කොටුවේ =$B3+B2 සූත්‍රය ඇතුළත් කර ඇත. එම සූත්‍රය C5 කොටුවට පිටපත් කළ විට, C5 කොටුවේ ඇති සූත්‍රය ලියා දක්වන්න.`,
    markingHint:
      "(i) =D3-E3 | (ii) =D8-E8 | (iii)(a) =MIN(B3:B9) (b) =MAX(C3:C9) | (iv) D, E, A, C, B | (v) තීරු (Column) | (vi) =$B4+C3",
  },
  {
    orderIndex: 4,
    type: "ESSAY",
    referenceImage: "/images/papers/ol-ict-excel/q4-solar.jpg",
    maxMarks: 10,
    prompt: `ප්‍රශ්නය 4
රටවල් 12 ක 2010 – 2021 කාලසීමාවේ සූර්ය බලශක්ති උත්පාදනය පිළිබඳ සංඛ්‍යාලේඛන සහිත පැතුරුම්පතක කොටසක් ඉහත දැක්වේ. (Solar electricity in years 2010-2021 (TWh))

(i) වසර 12 ක සූර්ය බලශක්ති උත්පාදනයේ වැඩිවීම (Increase in 12 years) N තීරුවේ දැක්වේ. එය ගණනය කරන්නේ 2021 වසරේ අගයෙන් 2010 වසරේ අගය අඩු කිරීමෙනි. ඕස්ට්‍රේලියාවේ (Australia) වැඩිවීම ගණනය කිරීමට N3 කොටුවෙහි ඇතුළත් කළ යුතු සූත්‍රය ලියා දක්වන්න.

(ii) අනෙකුත් රටවල වැඩිවීම ගණනය කිරීමට N3 කොටුවේ සූත්‍රය N4:N14 කොටු පරාසයට පිටපත් කරන ලදී. එවිට ශ්‍රී ලංකාව සඳහා වැඩිවීම ගණනය කරන N12 කොටුවෙහි ඇති සූත්‍රය ලියා දක්වන්න.

(iii) 2020 වසරට සාපේක්ෂව 2021 වසරේ සූර්ය බලශක්ති උත්පාදනයේ වැඩිවීම (Increase in 2021 relative to 2020) O තීරුවේ දැක්වේ.
    (a) අඩුම වැඩිවීම (lowest increase) ලබා ගැනීමට O15 කොටුවෙහි ලිවිය යුතු සූත්‍රය කුමක් ද?
    (b) වැඩිම වැඩිවීම (highest increase) ලබා ගැනීමට O16 කොටුවෙහි ලිවිය යුතු සූත්‍රය කුමක් ද?
    සටහන: සූත්‍ර ලිවීමේදී =function(cell1:cell2) ආකාරය භාවිත කරන්න.

(iv) ඕස්ට්‍රේලියාවේ වැඩිවීම, වැඩිම වැඩිවීමේ අගයේ (O16) ප්‍රතිශතයක් ලෙස P3 කොටුවෙහි =(O3/O16)*100 සූත්‍රයෙන් ගණනය කර ඇත. එම සූත්‍රය P4:P14 කොටු පරාසයට පිටපත් කළ විට නිවැරදි ප්‍රතිඵල ලැබීමට P3 කොටුවේ ලිවිය යුතු සූත්‍රය ලියා දක්වන්න.

(v) 2021 වසරේ වැඩිවීම් සැසඳීමට රේඛා (line) සහ වට (pie) ප්‍රස්තාර අතරින් වඩාත් සුදුසු ප්‍රස්තාර වර්ගය කුමක් ද?`,
    markingHint:
      "(i) =M3-B3 | (ii) =M12-B12 | (iii)(a) =MIN(O3:O14) (b) =MAX(O3:O14) | (iv) =(O3/$O$16)*100 (or =(O3/O$16)*100) | (v) රේඛා (Line)",
  },
  {
    orderIndex: 5,
    type: "ESSAY",
    referenceImage: "/images/papers/ol-ict-excel/q5-accidents.jpg",
    maxMarks: 10,
    prompt: `ප්‍රශ්නය 5
2018 වර්ෂයට අදාළ වාර්තා වූ මාර්ග අනතුරුවල සංඛ්‍යාලේඛන සමහරක් ඉහත පැතුරුම්පතේ කොටසක පෙන්වා ඇත. (Accident Data for Year 2018)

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
    referenceImage: "/images/papers/ol-ict-excel/q6-cricket.jpg",
    maxMarks: 10,
    prompt: `ප්‍රශ්නය 6
වැඩිම ශතක (100s) ලබා ගත් ටෙස්ට් ක්‍රිකට් ක්‍රීඩකයන්ගේ සංඛ්‍යාලේඛන කිහිපයක් ඉහත පැතුරුම්පතේ කොටසක පෙන්වා ඇත. (Most Centuries (100s) Scored by Cricket Players)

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
• Player : ක්‍රීඩකයා | Innings : ඉනිම | Not Outs : නොදැමුණු ඉනිම | Runs : ලකුණු
• Average : සාමාන්‍ය | Centuries (100s) : ශතක | Fifties (50s) : පනස් | Ducks (zeros) : ශුන්‍ය`,
    markingHint:
      "(i) =F3/(D3-E3) | (ii) =F5/(D5-E5) | (iii) H3:H22 තෝරා -> Format Cells -> Number -> Decimal places: 2 -> OK | (iv) =MAX(H3:H22) | (v)(a) වට (pie) (b) ස්ථම්භ (bar)",
  },
];

let syncedInMemory = false;

export async function ensureOfficialPapers() {
  if (syncedInMemory) return;

  try {
    const existing = await prisma.paper.findFirst({
      where: { title: EXCEL_PAPER_TITLE },
      include: { questions: { orderBy: { orderIndex: "asc" } } },
    });

    if (existing) {
      // Sync updated Sinhala prompts & marking hints in-place without disturbing any student attempts
      const needsUpdate = existing.questions.some((q) => {
        const target = OFFICIAL_EXCEL_QUESTIONS.find(
          (oq) => oq.orderIndex === q.orderIndex
        );
        return target && q.prompt !== target.prompt;
      });

      if (needsUpdate) {
        for (const target of OFFICIAL_EXCEL_QUESTIONS) {
          const match = existing.questions.find(
            (q) => q.orderIndex === target.orderIndex
          );
          if (match) {
            await prisma.question.update({
              where: { id: match.id },
              data: {
                prompt: target.prompt,
                markingHint: target.markingHint,
                referenceImage: target.referenceImage,
              },
            });
          } else {
            await prisma.question.create({
              data: {
                paperId: existing.id,
                ...target,
              },
            });
          }
        }
      }

      syncedInMemory = true;
      return;
    }

    await prisma.paper.create({
      data: {
        title: EXCEL_PAPER_TITLE,
        subject: "O/L ICT — Excel",
        description:
          "සාමාන්‍ය පෙළ ICT පසුගිය විභාග ප්‍රශ්න පත්‍රවල විද්‍යුත් පැතුරුම්පත් (Spreadsheet / Excel) ප්‍රශ්න 1 සිට 6 දක්වා වෙන් වෙන්ව ඇතුළත් කළ සම්පූර්ණ Essay ප්‍රශ්න පත්‍රය.",
        durationMinutes: 90,
        status: "PUBLISHED",
        sourceImages: JSON.stringify(
          OFFICIAL_EXCEL_QUESTIONS.map((q) => q.referenceImage)
        ),
        questions: {
          create: OFFICIAL_EXCEL_QUESTIONS,
        },
      },
    });

    syncedInMemory = true;
  } catch (err) {
    console.error("ensureOfficialPapers warning:", err);
  }
}
