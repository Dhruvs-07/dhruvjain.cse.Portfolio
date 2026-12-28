Dhruv Jain — Cybersecurity Portfolio

FILES
  index.html         main page
  certificates.html  separate Certificates page
  style.css          all styling (dark + light mode)
  config.js          YOUR email, social links, résumé file name  (edit once, both pages update)
  script.js          main page behaviour + the SKILLS and PROJECTS lists
  certificates.js    the CERTIFICATES list
  images/certificates/   certificate pictures go here
  certificates/          certificate PDFs go here

HOW TO RUN
  Keep everything in the same folder and open index.html in a browser.

HOW TO ADD YOUR RÉSUMÉ
  1. Save your résumé as a PDF and name it  resume.pdf
  2. Put it in the SAME folder as index.html (next to config.js).
  3. Done — the "Résumé ↓" button in the hero downloads it.
  Different file name?  Change  resume: "..."  in config.js.   Want no button?  Set it to "".
  Publishing on GitHub Pages / Netlify? Upload resume.pdf along with the other files.

HOW TO ADD SKILLS  (script.js -> const SKILLS)
  Copy the example in the comment, paste it inside the [ ], edit it. Until you add some, the section shows a "Toolkit loading…" card.
  With 3 or more skills a Cards / Radar switch appears automatically.

HOW TO ADD PROJECTS  (script.js -> const PROJECTS)
  Same idea. Tags become filter buttons. Optional screenshot: image: "images/my-project.png"

HOW TO ADD CERTIFICATES  (certificates.js -> const CERTIFICATES)
  1. Put the certificate picture in  images/certificates/   (and the PDF, if you have one, in  certificates/ ).
  2. Copy the example block in certificates.js, paste it inside the [ ], and fill in title, issuer, date,
     image: "images/certificates/your-file.png"   and optionally file / link / credentialId.
  The Certificates page shows a card for each; clicking opens a viewer with Open PDF / Verify buttons.
  Issuers automatically become filter buttons.

HOW TO ADD MORE LAB TOOLS
  The "Try it yourself" section currently has the password tool only. To add another, copy the tab button and the
  panel in index.html (see the comment there) and add its code to the SECURITY LAB part of script.js.

OTHER FEATURES
  Light / dark mode button and 4 accent colours (remembered between visits) • interactive terminal in the hero
  (type "help") • Ctrl+K quick-jump palette • animated network background • contact form (opens the visitor's email app)

NOTE: the Education timeline, skills, projects and certificates are yours to edit — nothing in them is made up.
