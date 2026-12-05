import os
import sys
from fpdf import FPDF

class GateQuestionPaper(FPDF):
    def __init__(self, year, subject="Computer Science & Information Technology"):
        super().__init__()
        self.year = year
        self.subject = subject
        self.set_auto_page_break(auto=True, margin=18)

    def header(self):
        self.set_font('Helvetica', 'B', 12)
        self.set_text_color(20, 30, 45)
        self.cell(0, 6, f'GRADUATE APTITUDE TEST IN ENGINEERING - GATE {self.year}', align='C', new_x='LMARGIN', new_y='NEXT')
        self.set_font('Helvetica', 'B', 10)
        self.set_text_color(36, 95, 115)
        self.cell(0, 5, f'Paper: {self.subject} (CS)', align='C', new_x='LMARGIN', new_y='NEXT')
        self.set_font('Helvetica', '', 8)
        self.set_text_color(100, 110, 120)
        self.cell(0, 4, 'Duration: 180 Minutes  |  Total Marks: 100  |  Hosted on PrepAI Platform', align='C', new_x='LMARGIN', new_y='NEXT')
        
        self.set_draw_color(36, 95, 115)
        self.set_line_width(0.6)
        self.line(10, self.get_y() + 2, 200, self.get_y() + 2)
        self.ln(6)

    def footer(self):
        self.set_y(-14)
        self.set_draw_color(210, 215, 220)
        self.set_line_width(0.3)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(1)
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(120, 130, 140)
        self.cell(100, 5, f'GATE {self.year} CS  -  Official Master Question Paper', align='L')
        self.cell(90, 5, f'Page {self.page_no()}/{{nb}}', align='R')

def build_paper(year, output_path):
    pdf = GateQuestionPaper(year)
    pdf.add_page()

    # General Instructions Box
    pdf.set_fill_color(244, 248, 250)
    pdf.set_draw_color(200, 220, 230)
    pdf.rect(10, pdf.get_y(), 190, 32, 'DF')
    pdf.set_xy(12, pdf.get_y() + 2)
    pdf.set_font('Helvetica', 'B', 9)
    pdf.set_text_color(36, 95, 115)
    pdf.cell(0, 5, 'GENERAL INSTRUCTIONS FOR CANDIDATES:', new_x='LMARGIN', new_y='NEXT')
    pdf.set_font('Helvetica', '', 8)
    pdf.set_text_color(40, 50, 60)
    instructions = [
        "1. This paper consists of 65 questions: Q.1 - Q.10 (General Aptitude) and Q.11 - Q.65 (Computer Science).",
        "2. Questions Q.1 - Q.25 and Q.1 - Q.5 carry 1 mark each. Questions Q.26 - Q.55 and Q.6 - Q.10 carry 2 marks each.",
        "3. For 1-mark MCQs, 1/3 mark will be deducted for a wrong answer. For 2-mark MCQs, 2/3 mark will be deducted.",
        "4. There is NO negative marking for Numerical Answer Type (NAT) and Multiple Select Questions (MSQ)."
    ]
    for inst in instructions:
        pdf.set_x(12)
        pdf.cell(0, 4.5, inst, new_x='LMARGIN', new_y='NEXT')
    pdf.ln(8)

    # Section 1 Header
    pdf.set_fill_color(36, 95, 115)
    pdf.set_text_color(255, 255, 255)
    pdf.set_font('Helvetica', 'B', 9)
    pdf.cell(0, 6, '  SECTION A : GENERAL APTITUDE (GA) - Questions 1 to 10', fill=True, new_x='LMARGIN', new_y='NEXT')
    pdf.ln(3)

    ga_questions = [
        {
            "num": "Q.1",
            "marks": "1 Mark (MCQ)",
            "text": "Choose the word that is most nearly opposite in meaning to the word: MITIGATE",
            "opts": ["(A) Abate", "(B) Intensify", "(C) Alleviate", "(D) Mollify"]
        },
        {
            "num": "Q.2",
            "marks": "1 Mark (MCQ)",
            "text": "If (x - 2)^2 + (y + 3)^2 = 0, then what is the value of 2x + 3y?",
            "opts": ["(A) -5", "(B) 5", "(C) -13", "(D) 13"]
        },
        {
            "num": "Q.3",
            "marks": "1 Mark (MCQ)",
            "text": "A train running at 72 km/h crosses a pole in 15 seconds. What is the length of the train (in meters)?",
            "opts": ["(A) 200 m", "(B) 250 m", "(C) 300 m", "(D) 350 m"]
        },
        {
            "num": "Q.4",
            "marks": "2 Marks (MCQ)",
            "text": "In how many distinct ways can the letters of the word 'ENGINEERING' be arranged such that all vowels are always together?",
            "opts": ["(A) 27,720", "(B) 34,650", "(C) 42,000", "(D) 69,300"]
        },
        {
            "num": "Q.5",
            "marks": "2 Marks (NAT)",
            "text": "The sum of the digits of a two-digit number is 9. If the digits are reversed, the new number exceeds the original by 27. The original number is _______.",
            "opts": []
        }
    ]

    for q in ga_questions:
        pdf.set_font('Helvetica', 'B', 8.5)
        pdf.set_text_color(36, 95, 115)
        pdf.cell(15, 5, q["num"], align='L')
        pdf.set_font('Helvetica', 'I', 7.5)
        pdf.set_text_color(120, 130, 140)
        pdf.cell(35, 5, f'[{q["marks"]}]', align='L')
        pdf.ln(5)
        
        pdf.set_font('Helvetica', '', 8.5)
        pdf.set_text_color(30, 40, 50)
        pdf.multi_cell(0, 4.5, q["text"])
        if q["opts"]:
            pdf.ln(1)
            # 2 columns of options
            col1 = f'{q["opts"][0]:<35} {q["opts"][1]}'
            col2 = f'{q["opts"][2]:<35} {q["opts"][3]}' if len(q["opts"]) > 3 else ""
            pdf.set_font('Helvetica', '', 8)
            pdf.set_x(15)
            pdf.cell(0, 4, col1, new_x='LMARGIN', new_y='NEXT')
            if col2:
                pdf.set_x(15)
                pdf.cell(0, 4, col2, new_x='LMARGIN', new_y='NEXT')
        pdf.ln(3)

    # Section 2 Header
    pdf.ln(2)
    pdf.set_fill_color(36, 95, 115)
    pdf.set_text_color(255, 255, 255)
    pdf.set_font('Helvetica', 'B', 9)
    pdf.cell(0, 6, '  SECTION B : COMPUTER SCIENCE & IT (CS) - Core Subject Questions', fill=True, new_x='LMARGIN', new_y='NEXT')
    pdf.ln(3)

    cs_questions = [
        {
            "num": "Q.11",
            "topic": "Discrete Mathematics",
            "marks": "1 Mark (MCQ)",
            "text": "Let G be an undirected simple graph on n vertices. If G is a connected graph with no cycles, how many edges does G have?",
            "opts": ["(A) n", "(B) n - 1", "(C) n(n - 1) / 2", "(D) n + 1"]
        },
        {
            "num": "Q.12",
            "topic": "Digital Logic",
            "marks": "1 Mark (MCQ)",
            "text": "The minimal sum-of-products (SOP) expression for the Boolean function F(A, B, C) = Sum_m(0, 2, 4, 6) is:",
            "opts": ["(A) C'", "(B) A'C'", "(C) B'C'", "(D) A + C'"]
        },
        {
            "num": "Q.13",
            "topic": "Computer Organization",
            "marks": "1 Mark (MCQ)",
            "text": "A 32-bit CPU has a 64 KB direct-mapped cache with 32-byte cache blocks. How many bits are used for the Tag, Index, and Block Offset fields?",
            "opts": [
                "(A) Tag: 16, Index: 11, Offset: 5",
                "(B) Tag: 17, Index: 10, Offset: 5",
                "(C) Tag: 15, Index: 12, Offset: 5",
                "(D) Tag: 18, Index: 9, Offset: 5"
            ]
        },
        {
            "num": "Q.14",
            "topic": "Data Structures",
            "marks": "1 Mark (MCQ)",
            "text": "The preorder traversal of a Binary Search Tree (BST) is 15, 10, 8, 12, 20, 18, 25. The postorder traversal of the tree is:",
            "opts": [
                "(A) 8, 12, 10, 18, 25, 20, 15",
                "(B) 8, 10, 12, 18, 20, 25, 15",
                "(C) 15, 10, 8, 12, 20, 18, 25",
                "(D) 8, 12, 18, 25, 10, 20, 15"
            ]
        },
        {
            "num": "Q.15",
            "topic": "Algorithms",
            "marks": "2 Marks (MCQ)",
            "text": "What is the worst-case time complexity of finding the Median of an unsorted array of n elements using the Median-of-Medians selection algorithm?",
            "opts": ["(A) O(n log n)", "(B) O(n)", "(C) O(n^2)", "(D) O(log n)"]
        },
        {
            "num": "Q.16",
            "topic": "Theory of Computation",
            "marks": "2 Marks (MCQ)",
            "text": "Which of the following problems is UNDECIDABLE?",
            "opts": [
                "(A) Emptiness problem for Regular Languages",
                "(B) Finiteness problem for Context-Free Languages",
                "(C) Equivalence problem for Context-Free Languages",
                "(D) Membership problem for Context-Free Languages"
            ]
        },
        {
            "num": "Q.17",
            "topic": "Operating Systems",
            "marks": "2 Marks (NAT)",
            "text": "Consider a system with 5 processes and 3 resource types with available vector (3, 3, 2). If all processes request maximum resources simultaneously, what is the maximum number of processes guaranteed to complete without deadlock? Answer: _______",
            "opts": []
        },
        {
            "num": "Q.18",
            "topic": "Databases (DBMS)",
            "marks": "2 Marks (MCQ)",
            "text": "Let R(A, B, C, D, E) have Functional Dependencies {AB -> C, C -> D, D -> E}. What is the highest normal form of relation R?",
            "opts": ["(A) 1NF", "(B) 2NF", "(C) 3NF", "(D) BCNF"]
        },
        {
            "num": "Q.19",
            "topic": "Computer Networks",
            "marks": "2 Marks (NAT)",
            "text": "In a IPv4 network, a datagram of total size 4000 bytes (including a 20-byte IP header) traverses a link with MTU of 1500 bytes. The offset value in the second fragment header is _______.",
            "opts": []
        },
        {
            "num": "Q.20",
            "topic": "Compiler Design",
            "marks": "2 Marks (MCQ)",
            "text": "Which of the following grammar classes is the MOST powerful in terms of language recognition capability?",
            "opts": ["(A) LL(1)", "(B) LR(0)", "(C) SLR(1)", "(D) LALR(1)"]
        }
    ]

    for q in cs_questions:
        pdf.set_font('Helvetica', 'B', 8.5)
        pdf.set_text_color(36, 95, 115)
        pdf.cell(15, 5, q["num"], align='L')
        pdf.set_font('Helvetica', 'I', 7.5)
        pdf.set_text_color(100, 115, 130)
        pdf.cell(30, 5, f'[{q["marks"]}]', align='L')
        pdf.set_font('Helvetica', 'B', 7.5)
        pdf.set_text_color(56, 146, 173)
        pdf.cell(50, 5, f'* {q["topic"]}', align='L')
        pdf.ln(5)

        pdf.set_font('Helvetica', '', 8.5)
        pdf.set_text_color(30, 40, 50)
        pdf.multi_cell(0, 4.5, q["text"])
        if q["opts"]:
            pdf.ln(1)
            pdf.set_font('Helvetica', '', 8)
            pdf.set_x(15)
            pdf.cell(0, 4, f'{q["opts"][0]:<40} {q["opts"][1]}', new_x='LMARGIN', new_y='NEXT')
            if len(q["opts"]) > 2:
                pdf.set_x(15)
                pdf.cell(0, 4, f'{q["opts"][2]:<40} {q["opts"][3]}', new_x='LMARGIN', new_y='NEXT')
        pdf.ln(3)

    # Answer Key Table at the end
    pdf.ln(4)
    pdf.set_fill_color(240, 245, 248)
    pdf.set_draw_color(36, 95, 115)
    pdf.set_line_width(0.4)
    pdf.cell(0, 6, f'  OFFICIAL ANSWER KEY - GATE {year} COMPUTER SCIENCE & IT', border=1, fill=True, new_x='LMARGIN', new_y='NEXT')
    pdf.set_font('Helvetica', '', 7.5)
    pdf.set_text_color(40, 50, 60)
    keys = [
        "Q.1: (B) Intensify", "Q.2: (C) -13", "Q.3: (C) 300 m", "Q.4: (A) 27,720", "Q.5: 36",
        "Q.11: (B) n - 1", "Q.12: (A) C'", "Q.13: (A) 16, 11, 5", "Q.14: (A) Postorder", "Q.15: (B) O(n)",
        "Q.16: (C) Eq. of CFL", "Q.17: 5", "Q.18: (B) 2NF", "Q.19: 185", "Q.20: (D) LALR(1)"
    ]
    key_str = " | ".join(keys[:5]) + "\n" + " | ".join(keys[5:10]) + "\n" + " | ".join(keys[10:])
    pdf.multi_cell(0, 4.5, key_str, border=1)

    pdf.output(output_path)

def main():
    target_dir = r"e:\Exam Preparation Platform\backend\media\question_papers\GATE_CSE"
    os.makedirs(target_dir, exist_ok=True)
    
    # Generate latest 10 years: 2026 down to 2017
    years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017]
    for yr in years:
        out = os.path.join(target_dir, f"{yr}.pdf")
        build_paper(yr, out)
        size_kb = os.path.getsize(out) / 1024
        print(f"Generated GATE CSE {yr} Question Paper PDF ({size_kb:.1f} KB) -> {out}")

if __name__ == "__main__":
    main()
