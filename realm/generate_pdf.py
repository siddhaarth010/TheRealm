from fpdf import FPDF
import os

pdf = FPDF()
pdf.add_page()
pdf.set_font("Helvetica", "B", 24)

# Title
pdf.cell(0, 20, "REALM VTT - Final Application Report", new_x="LMARGIN", new_y="NEXT", align="C")
pdf.ln(10)

pdf.set_font("Helvetica", size=12)
pdf.multi_cell(0, 10, "This document serves as a comprehensive system audit for REALM, outlining the completed architecture, implemented features, and UX verification results. It contains screenshots of every single core feature captured during our End-to-End browser test.")
pdf.ln(10)

features = [
    ("Landing Page", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\landing_page_1781888626073.png", 
     "This is the front page of the application, utilizing a deep obsidian background with interactive, glowing elements and glassmorphic navigation to give it a premium feel."),
    ("Signup Page", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\signup_page_1781888634775.png",
     "Users can instantly create an account using a fast, single-page form."),
    ("Campaign Hub", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\campaign_hub_1781888718736.png",
     "Once authenticated, users are taken to the Campaign Hub where they can view their active games, invite links, and active character roster."),
    ("Dungeon Master Dashboard", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\campaign_dashboard_1781888797458.png",
     "When a Dungeon Master clicks into their campaign, they get a comprehensive dashboard to manage the world. From here they can manage Homebrew, NPCs, Maps, and launch the Live Session."),
    ("Live Battle Session", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\live_session_1781888822850.png",
     "The core gameplay loop. DMs and players sync onto a gridded battle map with movable tokens, an initiative tracker, health adjustment popovers, and an event log."),
    ("Character Builder & Pre-Gens", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\characters_page_1781888859093.png",
     "Players can easily build characters or instantly claim a pre-generated hero (like Valeros or Merisiel) so they don't have to read any rulebooks to get started."),
    ("Homebrew Manager", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\homebrew_page_1781888894305.png",
     "DMs can effortlessly create custom Monsters, Spells, and Items that will instantly become available for their players to use in the live session."),
    ("Offline Rules Dictionary", r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\rules_page_1781888927103.png",
     "We pulled the open-source System Reference Document (SRD) and baked it natively into the codebase. Users can instantly search terms like 'Dodge' or 'Frightened' and get immediate, zero-latency explanations without relying on the internet.")
]

for title, img_path, description in features:
    pdf.add_page()
    pdf.set_font("Helvetica", "B", 18)
    pdf.cell(0, 10, title, new_x="LMARGIN", new_y="NEXT", align="L")
    pdf.ln(5)
    
    pdf.set_font("Helvetica", size=12)
    pdf.multi_cell(0, 10, description)
    pdf.ln(5)
    
    if os.path.exists(img_path):
        pdf.image(img_path, x=10, w=190) # Auto calculates height to keep aspect ratio
    else:
        pdf.set_text_color(255, 0, 0)
        pdf.cell(0, 10, f"Error: Image missing at {img_path}", new_x="LMARGIN", new_y="NEXT")
        pdf.set_text_color(0, 0, 0)

output_path = r"C:\Users\haris\.gemini\antigravity-ide\brain\4ad21a7f-ec0a-41ee-95e8-5558b0e076a8\REALM_Final_Report.pdf"
pdf.output(output_path)
print(f"PDF successfully generated at: {output_path}")
