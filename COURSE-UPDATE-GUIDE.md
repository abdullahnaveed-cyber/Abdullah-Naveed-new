# Course pages and enquiries: setup guide

## Kya add hua hai?

- Homepage aur Training page par compact course cards.
- Har course ka apna page: /training/course-web-address.
- Card se enquiry form: name, WhatsApp number aur selected course.
- Website enquiries admin dashboard mein save hoti hain: /admin/leads.
- Resend configure ho to usi inquiry ka email alert bhi bheja jata hai.
- Configure karne par website enquiry se owner ke WhatsApp par automatic alert jata hai.

## Website update kaise karein?

1. Is updated project ko apne existing project ke files ke saath merge karein. Agar aapki current files is ZIP se zyada nayi hain to replace karne se pehle changes compare karein. Apni .env.local, Vercel environment variables aur existing Firebase database ko delete ya overwrite na karein.
2. Apne Git repository mein changes commit aur push karein. Vercel deployment connected hai to us par updated build deploy ho jayegi.
3. Firebase Admin setup aur Firestore pehle ki tarah configured hone chahiye. Website inquiry tabhi successful dikhegi jab lead database mein save ho jaaye.
4. Admin panel kholain: /admin/content/courses. Har course ka short description 1–2 lines mein likhein. Course overview, audience, outcomes aur class format optional hain.
5. Course web address naya course banate waqt automatically generate ho sakta hai. Purane course ko save karne par uska current generated address preserve hota hai. Kisi address ko baad mein badalne se purana link kaam nahi karega.
6. Automatic WhatsApp alerts ke liye neeche diya gaya Meta WhatsApp Business Platform setup complete karein.
7. Homepage ya /training par ek test enquiry submit karein. /admin/leads par student ka naam, WhatsApp number aur course check karein. Test ke baad test lead delete kar sakte hain.

## Email alerts

Vercel project settings mein ye existing server-side environment variables configure hone chahiye:

- RESEND_API_KEY
- CONTACT_TO_EMAIL
- CONTACT_FROM_EMAIL

CONTACT_FROM_EMAIL aise sender ka hona chahiye jo aapke Resend account mein approved ho. Variables update karne ke baad Vercel par redeploy karke test enquiry bhejein. Website lead Firestore mein save hoti hai; email alert ki delivery Resend configuration aur service par depend karti hai. Email fail hone par saved lead admin dashboard mein rehti hai.

## Automatic WhatsApp alerts

Website form submit hone par student ka naam, WhatsApp number aur selected course, aapke diye huay recipient number par WhatsApp Business Platform se bhejne ki koshish hoti hai. Iske liye Meta business app, Cloud API enabled business phone number, authorized access token, recipient aur approved message template chahiye. Meta account ke rules aur charges apply ho sakte hain. Sirf normal WhatsApp app ya admin settings mein wa.me link add karna automatic alerts ke liye kaafi nahi hai.

Meta WhatsApp Manager mein ek approved **text body template** banayein, language en_US, jismein sirf ye teen positional variables isi order mein hon:

New course enquiry received.
Name: {{1}}
WhatsApp: {{2}}
Course: {{3}}

Template ko Meta ki approval chahiye; approval guaranteed nahi hai. Header ya buttons ke additional parameters use na karein. Testing mode mein recipient ko Meta ke allowed test numbers mein add karna pad sakta hai. Alert receive karne ke liye aisa WhatsApp number use karein jo aap control karte hain aur test delivery verify karein.

Vercel mein ye server-side environment variables set karein:

- WHATSAPP_ACCESS_TOKEN — authorized Meta Cloud API access token. Isay secret rakhein.
- WHATSAPP_PHONE_NUMBER_ID — Cloud API sender ka phone number ID.
- WHATSAPP_ALERT_TO — alerts receive karne wala WhatsApp number, country code ke saath sirf digits, jaise 923001234567.
- WHATSAPP_ALERT_TEMPLATE — Meta se approved template ka exact name.
- WHATSAPP_GRAPH_API_VERSION — aapki Meta app ke liye supported version, jaise v27.0.
- WHATSAPP_ALERT_LANGUAGE — template language code, example en_US. Khali ho to en_US use hota hai.

Variables add karne ke baad redeploy karein, form submit karke apne WhatsApp aur /admin/leads dono par check karein. Lead details mein WhatsApp alert status nazar aayega: **Accepted by Meta**, **Failed**, ya **Not configured**. Accepted ka matlab API ne message accept kiya; actual delivery ka confirmation is code mein nahi hai. Failure hone par lead dashboard mein saved rehti hai, magar is version mein failed alert automatically retry nahi hota.

Official setup reference: https://developers.facebook.com/documentation/business-messaging/whatsapp/overview

Website ka pehle se maujood floating WhatsApp chat button alag feature hai. Uska link /admin/settings ke Contact and social tab se control hota hai.

## Course information

Card par short description do lines tak show hoti hai; poori summary course page par bhi dikhti hai. Course overview, audience aur learning outcomes public page par show hote hain, isliye in fields mein sirf wohi text likhein jo public rakhna hai. Existing **Topics** field card, course page ya client-side page data mein include nahi ki gayi.

Jab Firebase courses collection mein entries maujood hoti hain, website unhein use karti hai. data/courses.ts sirf fallback hai; usay edit karna live Firebase courses ko update nahi karta.
