from pathlib import Path
from jinja2 import Template
config=dict(name="Rohit Sunkari",role="AI & Backend Engineer",location="Chennai, India",email="rohitsunkari08@gmail.com",github="https://github.com/rohitsunkari08",linkedin="https://linkedin.com/in/rohit-sunkari",photo="rohit.webp",resume="Rohit-Sunkari.pdf",accent="#ff4939",bg="#0B0F19",light_bg="#F8FAFC",light_ink="#121827",wipe_ms=600,orb_size=400,orb_opacity=0.22,orb_lag=0.1,ink="#f5f2eb",colors=['#ff5849','#a48aff','#52d7be'],labels=['Type agent','UI agent','Visual agent'],intro=4400,replay=9000,
bio="I build intelligent applications, event-driven data pipelines and backend systems using Python, Go and AWS.",
projects=[
("EV Fleet Copilot","Data engineering & applied AI","Go · LangGraph · XGBoost","When should a fleet charge, and which batteries need attention? I built a copilot to answer both questions for a simulated fleet of 100,000 EVs.","I used Go and Redpanda to convert five vehicle data formats into one event stream. A retrieval pipeline connects fleet questions to the underlying data. A dynamic programming scheduler selects charging times.","In simulation, the scheduler cut energy costs by 31.58% compared with charging on arrival. The battery model reduced mean absolute error by 43.5% against an age-and-odometer baseline.","fleet"),
("Multimodal Fake Content Detection","AI research","Python · ViViT · Bi-LSTM","I combined text, audio and video analysis in one framework for detecting misleading news and deepfakes.","The text model looks for patterns in language. AVTENet analyses video frames and audio together, while a knowledge graph checks claims against related information.","The framework pairs each verdict with an explanation. Research datasets included FakeAVCeleb, FakeNewsNet and LIAR.","signal"),
("CardioGuard","Machine learning & full stack","XGBoost · FastAPI · React","I built a cardiovascular risk model and a web interface that shows which factors shaped each prediction.","I used cross-validation, early stopping and regularisation to control overfitting. A Dockerised FastAPI service connects the model to a React interface and PostgreSQL.","The model reached a ROC AUC of 0.85+ on project data. SHAP and LIME explain individual predictions.","pulse")],
directory=[{'date': '',
  'fields': ('Answer questions that require evidence from several documents.',
             'I split documents into passages, embedded them and stored them in a vector index. For '
             'each question, a controller retrieves passages and checks whether they contain enough '
             'evidence to answer.',
             'A single search can miss a fact in another document. When the evidence is incomplete, the '
             'controller reformulates the question and searches again before composing an answer.',
             'Compared with a single retrieval pass, the loop improved how closely answers to complex '
             'questions followed the source documents.'),
  'role': 'Solo Developer',
  'stack': 'Python · RAG · Agentic Loop · LLM Orchestration · Vector Search',
  'status': 'Completed',
  'title': 'Enterprise Document Assistant'},
 {'date': '',
  'fields': ('Query a database or design a new schema in plain English.',
             'In Connect Mode, the Python backend reads the live schema and turns a question into SQL. '
             'In Design Mode, it uses the current draft to generate tables and relationships. React '
             'shows the SQL for review alongside the results or updated schema.',
             'Complex joins can lead a model to invent columns. I included verified table names, '
             'columns and relationships in each prompt and validated the generated statements on the '
             'backend.',
             'Both modes share one interface, so users can move from designing a schema to querying an '
             'existing database.'),
  'role': 'Solo Developer',
  'stack': 'React · Python · LLM Prompting · Natural Language to SQL · SQL · Relational Databases',
  'status': 'Completed',
  'title': 'NL-to-SQL Web Application'},
 {'date': 'Aug 2026 – Sep 2026',
  'fields': ('Split a shared electricity bill using each room’s AC meter readings.',
             'Flatmates enter the total bill and room readings in React. Flask calculates each room’s '
             'AC charge and splits the remaining cost among residents. Supabase stores meter readings '
             'and monthly itemised totals.',
             'Room charges and common usage had to add up to the original bill. I separated the two '
             'before splitting costs and reconciled rounding differences in the backend.',
             'Flatmates in a shared three-bedroom home use the app for monthly billing without manual '
             'spreadsheet calculations.'),
  'role': 'Solo Developer',
  'stack': 'React.js · Python · Flask · PostgreSQL · Supabase · Vercel',
  'status': 'Live',
  'title': 'EBS — Smart Electricity Bill Splitter'},
 {'date': 'Sep 2026',
  'fields': ('Help students post, find and request shared rides to campus.',
             'I designed the ride search and booking flows in Figma, then built responsive React '
             'screens. A REST API manages ride listings and booking state.',
             'The logo and icons needed to stay sharp across screen sizes. I built the brand mark as a '
             'React SVG component and mapped the Figma design tokens to reusable layouts.',
             'I delivered a working campus ride-sharing prototype, from the initial visual identity '
             'through the booking flow.'),
  'role': 'Designer & Full-Stack Developer',
  'stack': 'React · SVG / Custom Vector Components · REST API · Figma',
  'status': 'Completed',
  'title': 'CoRide'},
 {'date': 'May 2024',
  'fields': ('Classify public tweets and visualise sentiment by search term or hashtag.',
             'I used Tweepy to collect tweets, removed URLs and mentions, then tokenised text with NLTK '
             'and spaCy. TF-IDF features feed a support vector machine. Matplotlib and Seaborn show the '
             'sentiment distribution and model evaluation.',
             'Noisy text and sparse features made the baseline unstable. I used stratified train/test '
             'splits and tuned the model with grid-search cross-validation.',
             'The six reusable modules cover collection, preprocessing, feature extraction, '
             'classification, prediction and visualisation.'),
  'role': 'Solo Developer',
  'stack': 'Python 3 · scikit-learn · SVM · TF-IDF · NLTK · spaCy · Pandas · NumPy · Tweepy (Twitter '
           'API) · Matplotlib · Seaborn · GitHub',
  'status': 'Completed',
  'title': 'Twitter Sentiment Analysis'}],
leadership=[
    ("Community Head of Team Operations","Aaruush","Aug 2023 – May 2025","I co-organised A’26, Aaruush’s flagship techno-cultural festival, with my fellow Community Heads. We secured campus permissions, coordinated resources across teams and planned transport and event routes. We set up help desks and stations for summits, expos and runs, and managed crowd flow and crisis response."),
    ("HR and Administration Lead","AWS Student Builder Group, SRMIST","Aug 2025 – Jan 2026","I coordinated the Kickstart series and peer training, and helped run the group’s launch and virtual cloud workshops.")],
background=[("Education","B.Tech in Artificial Intelligence","SRM Institute of Science and Technology","2023 – May 2027 (expected)","Final-year student · CGPA 9.01 / 10"),("Certifications","Cloud & AI","AWS · Oracle · IBM","","AWS Certified Cloud Practitioner · Oracle Cloud Infrastructure Agentic AI Foundations Associate · IBM RAG and Agentic AI")],
process=[("Define the decision","For the fleet project, I started with a concrete choice. Should a vehicle charge now or wait for cheaper electricity?"),("Build the pipeline","I bring different data formats into one schema, filter duplicates and set aside invalid events for inspection."),("Test against a baseline","I compare the new approach with a simple alternative, like charging on arrival, so the improvement is measurable.")])
config.update(
    base='https://about-rohit.vercel.app',
    education='Final-year B.Tech student in Artificial Intelligence at SRM Institute of Science and Technology. I’m especially interested in the point where a model meets a real application.',
    cases=[
    dict(slug='ev-fleet',repo='Motorq_Hackathon',label='Simulated fleet · 100,000 vehicles',
        question='Can a fleet spend less on charging and still be ready for departure?',
        figures=[('114,249','peak events / second'),('43.5%','lower battery-health MAE'),('31.58%','net charging cost savings')],
        stages=[('01','Vehicle events','Five manufacturers send telemetry in different formats. A Go service translates each payload into the same schema before it enters the pipeline.'),
        ('02','Stream processing','Redpanda partitions events by vehicle ID to preserve order. The ingestion service validates readings, filters duplicates and separates invalid messages for inspection.'),
        ('03','Storage & models','ClickHouse stores telemetry history. XGBoost estimates battery health, while a dynamic programming scheduler weighs the tariff against the required charge at departure.'),
        ('04','Fleet copilot','LangGraph coordinates queries through FastAPI. Retrieval with pgvector brings the relevant context into questions about charging and battery health.')],
        decision='A cheap charging window is useless if the vehicle misses its route. I treated the departure time and required charge as constraints, then optimised electricity cost within them.',
        note='The throughput figure is a peak. Average ingestion was 83,361 events per second. These measurements describe the simulation, so real charging tariffs and driving patterns could change the savings.'),
    dict(slug='content-detection',repo='Fake_Content_Detection_System_Master',label='Research · Feb – Jul 2026',
        question='Which posts need a closer look at their audio and video?',
        figures=[('4','processing layers'),('3','media types'),('5','research data sources')],
        stages=[('01','Content hub','The ingestion layer wraps text, social context and media references in a common event format. This gives each subsequent layer the same starting point.'),
        ('02','Edge screening','A lightweight first pass uses text and social signals to prioritise posts. The text branch uses a bidirectional LSTM to read context in both directions.'),
        ('03','Cloud analysis','AVTENet combines video and audio features. ViViT processes frame sequences and the Audio Spectrogram Transformer examines sound. The framework also compares lip movement with speech.'),
        ('04','Evidence review','A knowledge graph helps check claims. The explanation layer exposes which signals contributed to the model’s verdict so a reviewer can investigate.')],
        decision='Analysing every frame of every post is expensive. I separated fast screening from deeper media analysis. A trade-off is that missed cases at the first stage may never reach the more expensive models.',
        note='The five sources were BuzzFace, FakeAVCeleb, FakeNewsNet, LIAR and Twitter event data. The counts describe project scope. A model verdict still needs a human review of the evidence.'),
    dict(slug='cardioguard',repo='',label='Research prototype · Clinical decision support',
        question='Can someone inspect what drove a cardiovascular risk prediction?',
        figures=[('0.85+','ROC AUC on project data'),('3','data sources'),('2','explanation methods')],
        stages=[('01','Clinical data','The project uses UCI Heart Disease, Framingham and Kaggle data to study how patient characteristics relate to cardiovascular risk.'),
        ('02','Model training','I trained an XGBoost model with cross-validation, early stopping and regularisation to reduce overfitting. ROC AUC measures how well the model ranks cases across thresholds.'),
        ('03','Local explanations','SHAP shows feature contributions to a prediction. LIME approximates how the model behaves near that particular case. These explanations describe model behaviour. They cannot establish causation.'),
        ('04','Application','A Dockerised FastAPI service returns results to a React interface. PostgreSQL handles persistence, with JWT authentication and role-based access controls.')],
        decision='A risk score alone gives a reviewer little to inspect. I paired predictions with local explanations so individual inputs can be examined alongside the model output.',
        note='The reported ROC AUC describes discrimination on project data. Clinical use would require external validation, calibration checks and review of errors across patient groups.')],
    secondary_links=[[],[],[('Live app','https://ebs-app.vercel.app/'),('GitHub','https://github.com/rohitsunkari08/EBS_app')],[('Live prototype','https://coride-frontend-murex.vercel.app/')],[('GitHub','https://github.com/rohitsunkari08/Twitter-Sentiment-Analysis')]],
    skills=[
    ('Languages',[
        ('Go',[(0,'Normalises incoming telemetry from five vehicle formats.')]),
        ('Python',[(0,'Powers the fleet copilot and model pipeline.'),(1,'Connects text, audio and video analysis.'),(2,'Trains the risk model and serves predictions.'),(3,'Runs multi-pass document retrieval.'),(4,'Validates generated SQL.'),(5,'Allocates room and shared electricity charges.'),(7,'Cleans tweets and trains the classifier.')]),
        ('SQL',[(4,'Generates queries against the active schema.'),(5,'Stores and retrieves billing history.')])]),
    ('AI & ML',[
        ('XGBoost',[(0,'Estimates battery health from vehicle history.'),(2,'Ranks cardiovascular risk on project data.')]),
        ('LangGraph',[(0,'Coordinates charging and battery-health queries.')]),
        ('Transformers',[(1,'ViViT processes video and AST processes audio.')]),
        ('SHAP / LIME',[(2,'Explains individual risk predictions.')]),
        ('RAG',[(0,'Retrieves relevant context with pgvector.'),(3,'Refines the search when the first results lack evidence.')])]),
    ('Backend & UI',[
        ('FastAPI',[(0,'Exposes the fleet copilot service.'),(2,'Serves predictions to the React client.')]),
        ('Flask',[(5,'Calculates each flatmate’s share of the bill.')]),
        ('React',[(2,'Displays scores and explanations.'),(4,'Shows query previews and schema changes.'),(5,'Displays each resident’s bill.'),(6,'Turns Figma screens into a ride-booking flow.')])]),
    ('Data & infrastructure',[
        ('PostgreSQL',[(0,'Supports retrieval through pgvector.'),(2,'Persists application records.'),(5,'Stores meter readings in Supabase.')]),
        ('Redpanda',[(0,'Partitions events by vehicle to preserve ordering.')]),
        ('ClickHouse',[(0,'Stores telemetry for historical analysis.')]),
        ('Docker',[(2,'Packages the inference API for deployment.')])])],
    additional='AWS · Terraform · C++ · Java · JavaScript · Git · CI/CD'
)
config['all_titles']=[p[0] for p in config['projects']]+[p['title'] for p in config['directory']]
site=Path('site')
def render(path,content,**extra):
    html=Template(content).render(**config,**extra)
    arrow='<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M2 14L14 2M3 2H14V13"/></svg>'
    (site/path).write_text(html.replace('↗',arrow))
home=Path('template').read_text()
render('index.html',home,page='',page_title=config['name']+' — '+config['role']+' | '+config['location'],description=config['bio'])
prefix=home.split('<header>')[0]
sub=prefix+Path('pages.html').read_text()
for i,case in enumerate(config['cases']):
    project=config['projects'][i]
    render(case['slug']+'.html',sub,page=case['slug']+'.html',page_title=project[0]+' — '+config['name'],description=project[3],case=case,project=project,index=i)
render('recruiter.html',sub,page='recruiter.html',page_title='Recruiter view — '+config['name'],description=config['bio'],case=None)
(site/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+config['base']+'/'+x+'</loc></url>' for x in ['','recruiter.html']+[c['slug']+'.html' for c in config['cases']])+'</urlset>')
(site/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+config['base']+'/sitemap.xml\n')
