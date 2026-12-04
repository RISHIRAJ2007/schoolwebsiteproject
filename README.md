# Saraswati Model School website

Node.js + Express + MongoDB. Enquiry form ka data MongoDB mein save hota hai. Notices aur events bhi MongoDB se aate hain.

## 1. VS Code mein chalane ke steps
1. Node.js (v18 ya naya) install karo: https://nodejs.org
2. MongoDB chuno (koi ek):
   - **Local:** MongoDB Community Server install karo (default `mongodb://127.0.0.1:27017` chalega).
   - **Cloud (free):** MongoDB Atlas pe free cluster banao aur connection string copy karo.
3. Zip extract karo, folder ko VS Code mein kholo (File > Open Folder).
4. Terminal kholo (Ctrl + `) aur chalao:
   ```
   npm install
   copy .env.example .env      (Mac/Linux: cp .env.example .env)
   ```
5. `.env` file kholo, `MONGODB_URI` aur `ADMIN_KEY` apni value se bharo.
6. `npm run dev` chalao, phir browser mein http://localhost:3000 kholo.

## 2. Data kahan save hota hai
- Website ke "Enquire now" form ka data MongoDB ke `enquiries` collection mein jata hai.
- MongoDB Compass (free app) se `saraswati_school` database kholkar dekh sakte ho.
- Ya API se (ADMIN_KEY ke saath):
  ```
  curl http://localhost:3000/api/enquiries -H "x-admin-key: YOUR_ADMIN_KEY"
  ```

## 3. Notice ya event jodna
```
curl -X POST http://localhost:3000/api/notices \
  -H "Content-Type: application/json" -H "x-admin-key: YOUR_ADMIN_KEY" \
  -d '{"type":"notice","label":"New","text":"Winter break from 25 Dec"}'
```
`type` ya to `notice` hai ya `event` (event ke liye label mein date likho, jaise "12 Dec"). Hatane ke liye `DELETE /api/notices/<id>`.

## 4. Photos
Photos abhi school ki purani site se direct link hoti hain. Behtar hai ki unhe download karke `public/images/` mein rakho aur `public/index.html` mein `src` badal do, taaki purani site band hone par bhi dikhein.

## 5. Deploy kaise karein (Render + MongoDB Atlas, free)
1. **Atlas:** cluster banao > Database Access mein user banao > Network Access mein `0.0.0.0/0` allow karo > Connect se connection string lo (password daalna mat bhoolna).
2. Code GitHub pe push karo (`.env` push mat karna, wo `.gitignore` mein hai).
3. **Render.com** pe New > Web Service > apna GitHub repo chuno.
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: `MONGODB_URI` (Atlas wali string) aur `ADMIN_KEY`.
4. Deploy hone ke baad Render ka link mil jayega. Apna domain jodna ho to Render ke Settings > Custom Domains mein jodo.
