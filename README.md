# עגלות קפה לידי

מפת עגלות קפה בכל הארץ: מה פתוח עכשיו ברדיוס שבוחרים, או באזור אחר, עם שעות, טלפון, אינסטגרם וניווט.

- אתר סטטי, בלי שרת ובלי מפתחות. אפשר לארח בכל מקום שמגיש קבצים ב־HTTPS (המיקום בדפדפן דורש HTTPS).
- `data/carts.json`: העגלות. `tools/refresh.py` מרענן אותו מהמקורות, וה־GitHub Action מריץ אותו כל לילה.
- `tools/extra.json`: עגלות והשלמות שנאספו ידנית מכתבות. כאן מוסיפים עגלה חסרה.
- הרצה מקומית: `python3 -m http.server`

מקורות: Coffee Trail, HappyTLV, איפה אוכלים, כיפה. מפה: © OpenStreetMap contributors (ODbL), © OpenMapTiles. קו חוף: Natural Earth. תמונות: ויקישיתוף, הקרדיט והרישיון ב־`data/photos.json` ובאתר; תמונות הקפה והקרוואן מ־WordPress Photos (CC0).
