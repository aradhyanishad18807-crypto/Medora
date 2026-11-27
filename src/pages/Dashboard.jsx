
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, Pill, FileText, HeartPulse, Users, Bot, LogOut,
  Menu, X, CheckCircle2, Clock, Activity, UserRound, Trash2,
  ChevronRight, ChevronLeft, Upload, History, CalendarDays,
  Leaf, Sparkles, ArrowRight, ShieldCheck, ClipboardList,
  BookOpen, Newspaper
} from "lucide-react";
import MedicineTracker from "./MedicineTracker";
import MedicalReports from "../MedicalReports";
import FamilyProfile from "./FamilyProfile";
import MediiAssistant from "./MediiAssistant";
import MyProfile from "../components/MyProfile";
import HealthHistory from "./HealthHistory";
import "./Dashboard.css";

const STORE = "medora_dashboard_medicines";

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const isTakenToday = (medicine) => {
  const times = (medicine.times?.length ? medicine.times : [medicine.time]).filter(Boolean);
  const takenDoses = (medicine.history || []).filter(
    (e) => e.date === todayKey() && e.status === "Taken"
  ).length;
  return times.length > 0 && takenDoses >= times.length;
};


/* HEALTH NEWS DATA */
const healthNews = [
  {
    icon: "♡",
    en: "Heart Health Awareness",
    hi: "हृदय स्वास्थ्य जागरूकता",
    hg: "Heart health ka dhyan",
    image: "https://merrillpt.com/wp-content/uploads/Blog-Heading-Graphics-1200x628-34.png",
    desc: "Learn about everyday habits that support heart health.",
    dhi: "दिल की सेहत के लिए अच्छी रोज़मर्रा की आदतों के बारे में जानें।",
    dhg: "Roz ki healthy habits se heart ko support karein.",
    detail: "Heart health is an important part of overall wellbeing. A balanced routine, regular physical activity, adequate sleep and avoiding tobacco can support heart health. If you have concerns about your heart or family history, consult a qualified healthcare professional."
  },
  {
    icon: "◉",
    en: "World Diabetes Awareness",
    hi: "मधुमेह जागरूकता",
    hg: "Diabetes awareness",
    image: "https://myteampt.com/app/uploads/2020/12/DiabetesAwarenessMonth.jpg",
    desc: "Understand risk factors and the value of regular check-ups.",
    dhi: "जोखिम के कारणों और नियमित जाँच के महत्व को समझें।",
    dhg: "Risk factors aur regular check-up ki importance samjhein.",
    detail: "Diabetes affects how the body regulates blood glucose. Family history, lifestyle and other health factors can influence risk. Routine health check-ups and professional guidance can help people understand and manage their health."
  },
  {
    icon: "☼",
    en: "Mental Well-being",
    hi: "मानसिक स्वास्थ्य",
    hg: "Mental well-being",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTu9VXQbLXMmTJNqrbvmvrmXerYRPvoP9cFC2anHypSLa2aeKE9SmWS8ma8&s=10",
    desc: "Mental wellbeing is an important part of overall health.",
    dhi: "मानसिक स्वास्थ्य, संपूर्ण स्वास्थ्य का एक महत्वपूर्ण हिस्सा है।",
    dhg: "Mental wellbeing overall health ka important part hai.",
    detail: "Mental wellbeing matters just as much as physical wellbeing. Staying connected with trusted people, maintaining a balanced routine and making time for activities you enjoy can support emotional health. Reach out to a qualified professional if you need support."
  },
  {
    icon: "✚",
    en: "Importance of Vaccination",
    hi: "टीकाकरण का महत्व",
    hg: "Vaccination kyun zaroori hai",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4oasZOe-PNOtAf-wcfZWiLNK1EgNS8aTdqhpSjGnZaQ&s=10",
    desc: "Vaccines help protect individuals and communities from diseases.",
    dhi: "टीके लोगों और समुदायों को कई बीमारियों से बचाने में मदद करते हैं।",
    dhg: "Vaccines kai diseases se protection mein help karte hain.",
    detail: "Vaccination helps the immune system recognise and fight certain infections. Recommended vaccines vary by age, health condition and local guidelines. Speak with a healthcare professional about the vaccination schedule appropriate for you."
  },
  {
    icon: "☁",
    en: "Seasonal Flu Prevention",
    hi: "मौसमी फ्लू से बचाव",
    hg: "Seasonal flu se bachav",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6PzLjjrrYakMD0NXNX0wiU0QoBZPgV-pZTkjDXWGvcg&s=10",
    desc: "Know simple ways to reduce the spread of seasonal infections.",
    dhi: "मौसमी संक्रमणों के फैलाव को कम करने के आसान तरीके जानें।",
    dhg: "Seasonal infection ka spread kam karne ke simple tareeke.",
    detail: "Seasonal flu can spread through respiratory droplets and contaminated surfaces. Covering coughs and sneezes, washing hands, improving ventilation and following recommended vaccination guidance can help reduce the spread of infection."
  },
  {
    icon: "♀",
    en: "Women's Health Awareness",
    hi: "महिला स्वास्थ्य जागरूकता",
    hg: "Women's health awareness",
    image: "https://media.istockphoto.com/id/1406896488/vector/side-view-of-multi-ethnic-women-group-with-pink-ribbons-breast-cancer-awareness-and-support.jpg?s=612x612&w=0&k=20&c=OUr4Uc9dAzzk7C-56t65CzoWYXFfSCZpIwvBg7es-ZI=",
    desc: "Timely health information and check-ups matter at every age.",
    dhi: "हर उम्र में सही स्वास्थ्य जानकारी और जाँच महत्वपूर्ण हैं।",
    dhg: "Har age mein sahi health info aur check-up important hain.",
    detail: "Women's health includes physical, reproductive and emotional wellbeing. Health needs can change at different life stages. Reliable information and regular consultations with qualified healthcare professionals can help address individual needs."
  },
  {
    icon: "♡",
    en: "Children's Nutrition",
    hi: "बच्चों का पोषण",
    hg: "Children's nutrition",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV9pBvDZi9dTen_12TcgLYPTko5cVCu7yoPwBvEeXuYw&s=10",
    desc: "Balanced meals support children's growth and development.",
    dhi: "संतुलित भोजन बच्चों के विकास में मदद करता है।",
    dhg: "Balanced meals bachchon ki growth mein help karte hain.",
    detail: "Children need a variety of nourishing foods to support growth and development. Fruits, vegetables, whole grains, protein-rich foods and adequate water can contribute to balanced nutrition. Individual dietary needs should be discussed with a qualified professional."
  },
  {
    icon: "☾",
    en: "Healthy Sleep Research",
    hi: "स्वस्थ नींद",
    hg: "Healthy sleep",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpQGKZ_Qeh_MFMUN2LwbuiNNuk5_SCUYKkRiMWJBh5Jga-ARlGmuJ4-2Q&s=10",
    desc: "Sleep supports learning, mood, and general wellbeing.",
    dhi: "नींद सीखने, मनोदशा और सामान्य स्वास्थ्य को सहारा देती है।",
    dhg: "Sleep learning, mood aur wellbeing ko support karti hai.",
    detail: "Good-quality sleep supports memory, concentration, mood and general health. A regular sleep schedule and a comfortable sleeping environment may help improve sleep habits. Persistent sleep difficulties can be discussed with a healthcare professional."
  },
  {
    icon: "☘",
    en: "Air Pollution & Lung Health",
    hi: "वायु प्रदूषण और फेफड़ों का स्वास्थ्य",
    hg: "Air pollution aur lung health",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQU-RMfh85gN3AesaMvTjM-TmhdMGAMw7HZ5QX6B4Z8Xw&s=10",
    desc: "Air quality can affect breathing and respiratory health.",
    dhi: "हवा की गुणवत्ता साँस और फेफड़ों के स्वास्थ्य को प्रभावित कर सकती है।",
    dhg: "Air quality breathing aur lungs ko affect kar sakti hai.",
    detail: "Air pollution can affect the respiratory system, particularly in children, older adults and people with existing respiratory conditions. Checking local air-quality information and following public-health guidance can help reduce exposure."
  },
  {
    icon: "❋",
    en: "Food Safety Awareness",
    hi: "खाद्य सुरक्षा जागरूकता",
    hg: "Food safety awareness",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGPtMRU4DMvf9wpdhzggCRrDVVYnHnawX3aULoJ41JsQtAajZ72LRYSV8&s=10",
    desc: "Safe food handling and clean water help prevent illness.",
    dhi: "खाने को सुरक्षित रखना और साफ पानी बीमारियों से बचाव में मदद करते हैं।",
    dhg: "Safe food handling aur clean water illness se bachate hain.",
    detail: "Food safety begins with clean hands, safe water, proper cooking and appropriate food storage. Keeping raw and cooked foods separate and checking food freshness can help reduce the risk of foodborne illness."
  },
  {
    icon: "✧",
    en: "Oral Health Awareness",
    hi: "मौखिक स्वास्थ्य जागरूकता",
    hg: "Oral health awareness",
    image: "https://sa1s3optim.patientpop.com/assets/images/provider/photos/2287972.jpg",
    desc: "Daily oral hygiene and dental visits help maintain healthy teeth.",
    dhi: "रोज़ाना मुँह की सफाई और दाँतों की जाँच जरूरी है।",
    dhg: "Daily oral hygiene aur dental visits zaroori hain.",
    detail: "Oral health is connected to overall health. Brushing twice daily with fluoride toothpaste, cleaning between teeth and having regular dental check-ups can help maintain healthy teeth and gums."
  },
  {
    icon: "＋",
    en: "Regular Health Check-ups",
    hi: "नियमित स्वास्थ्य जाँच",
    hg: "Regular health check-up",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxJfMwPwBT5OzxLuQASz-VeuDXEZXY3nXfMwZRhb8MXQ&s=10",
    desc: "Routine check-ups can help identify some concerns early.",
    dhi: "नियमित जाँच से कुछ स्वास्थ्य समस्याओं का जल्दी पता चल सकता है।",
    dhg: "Regular check-up se kuch problems ka early pata chal sakta hai.",
    detail: "Routine health check-ups give healthcare professionals an opportunity to review general health, discuss concerns and recommend tests when appropriate. The frequency of check-ups depends on age, health history and individual needs."
  }
];

/* HEALTH TIPS DATA */
const healthTips = [
  {
    icon: "💧",
    en: "Stay Hydrated",
    hi: "पर्याप्त पानी पिएँ",
    hg: "Enough paani piyo",
    desc: "Drink water regularly and pay attention to your thirst.",
    dhi: "नियमित रूप से पानी पिएँ और प्यास लगने पर ध्यान दें।",
    dhg: "Regular paani piyo aur pyaas ko ignore mat karo.",
    detail: "Water helps the body regulate temperature, transport nutrients and perform everyday functions. Keep water accessible and drink regularly throughout the day. Your hydration needs may vary with weather, activity and health conditions.",
    image: "https://veganfirst.com/media/editorimages/internal%20FI%20main-min.jpg"
  },
  {
    icon: "☾",
    en: "Keep a Sleep Routine",
    hi: "नींद का नियमित समय रखें",
    hg: "Sleep routine banao",
    desc: "Try to sleep and wake up at a consistent time.",
    dhi: "सोने और जागने का समय नियमित रखने की कोशिश करें।",
    dhg: "Sone aur uthne ka time mostly same rakhne ki koshish karo.",
    detail: "A consistent sleep routine can support better rest. Try keeping a regular bedtime, creating a comfortable sleeping environment and reducing distractions before sleep.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHiLYc98qvACAow-L_7ThqDiOxZsmVg7shHksxE91rew&s=10"
  },
  {
    icon: "🥗",
    en: "Eat Balanced Meals",
    hi: "संतुलित भोजन करें",
    hg: "Balanced meals khao",
    desc: "Include a variety of fruits, vegetables, and other nourishing foods.",
    dhi: "फल, सब्ज़ियाँ और पौष्टिक खाद्य पदार्थ भोजन में शामिल करें।",
    dhg: "Meals mein fruits, vegetables aur nutritious food include karo.",
    detail: "A balanced meal includes a variety of foods that provide energy and nutrients. Include different fruits, vegetables, grains and protein sources according to your needs and preferences.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUmbbF_sGjrHn4vt4K_MAoBlpJ4C6oc9xwdegAqt_JIQ&s=10"
  },
  {
    icon: "✋",
    en: "Wash Hands Properly",
    hi: "हाथ अच्छी तरह धोएँ",
    hg: "Hands properly wash karo",
    desc: "Wash hands with soap, especially before eating and after using the toilet.",
    dhi: "खाने से पहले और शौचालय के बाद साबुन से हाथ धोएँ।",
    dhg: "Khaane se pehle aur washroom ke baad soap se hands wash karo.",
    detail: "Handwashing with soap and clean water helps remove germs. Wash your hands before preparing or eating food, after using the toilet and after coughing, sneezing or touching dirty surfaces.",
    image: "https://www.drkmh.com/images/blog_post/Blog-210-The-Importance-of-Washing-Hands.jpg"
  },
  {
    icon: "▣",
    en: "Take Screen Breaks",
    hi: "स्क्रीन से बीच-बीच में विराम लें",
    hg: "Screen breaks lo",
    desc: "Look away from screens regularly and give your eyes a break.",
    dhi: "स्क्रीन से नियमित विराम लें और आँखों को आराम दें।",
    dhg: "Screen se beech-beech mein break lo aur eyes ko rest do.",
    detail: "Long periods of screen use can cause eye strain and discomfort. Take regular breaks, blink often and adjust screen brightness and distance to a comfortable level.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqu9avh0l7hNE6kpNbBl7M7RCZ4tgIaf-DF9_H0SqjiA&s=10"
  },
  {
    icon: "✧",
    en: "Maintain Oral Hygiene",
    hi: "मुँह की सफाई रखें",
    hg: "Oral hygiene maintain karo",
    desc: "Brush twice daily and follow your dentist's advice.",
    dhi: "दिन में दो बार ब्रश करें और दंत चिकित्सक की सलाह मानें।",
    dhg: "Din mein do baar brush karo aur dentist ki advice follow karo.",
    detail: "Brush twice daily with fluoride toothpaste and clean between your teeth. Regular dental visits can help identify concerns and provide advice suited to your oral health.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRziUo_mHSIP1-E1dCnGchumxpUDTnx3ns7KIM4-UzmLg&s=10"
  },
  {
    icon: "♧",
    en: "Stay Physically Active",
    hi: "शारीरिक रूप से सक्रिय रहें",
    hg: "Active raho",
    desc: "Choose enjoyable movement that suits your ability and routine.",
    dhi: "अपनी क्षमता और दिनचर्या के अनुसार आनंददायक गतिविधि चुनें।",
    dhg: "Apni ability aur routine ke hisaab se enjoyable movement choose karo.",
    detail: "Movement can support physical and mental wellbeing. Choose enjoyable activities that suit your age, ability and routine. Rest when needed and seek professional advice if you have health concerns.",
    image: "https://mir-s3-cdn-cf.behance.net/project_modules/1400/24841564176947.5acb0d22efefd.jpg"
  },
  {
    icon: "☀",
    en: "Spend Time Outdoors Safely",
    hi: "सुरक्षित तरीके से बाहर समय बिताएँ",
    hg: "Safe tareeke se outdoors time bitao",
    desc: "Enjoy fresh air while using sun protection when needed.",
    dhi: "ज़रूरत के अनुसार धूप से बचाव करते हुए बाहर समय बिताएँ।",
    dhg: "Zaroorat par sun protection use karke fresh air enjoy karo.",
    detail: "Spending time outdoors can be refreshing. When sunlight is strong, use appropriate sun protection such as shade, protective clothing and sunscreen. Follow local weather and heat advisories.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRu7XmabifuQV9N_aex_uxbPe5bQpNija-e_9_1u-GfDM2484IEOIws4rEA&s=10"
  },
  {
    icon: "▤",
    en: "Organize Your Medicines",
    hi: "दवाओं को व्यवस्थित रखें",
    hg: "Medicines organize rakho",
    desc: "Keep medicines in their original packaging and follow prescribed directions.",
    dhi: "दवाओं को उनके मूल पैक में रखें और डॉक्टर के निर्देशों का पालन करें।",
    dhg: "Medicines original pack mein rakho aur prescribed directions follow karo.",
    detail: "Keep medicines in their original packaging and store them according to the label. Follow the prescribed dose and schedule. Do not change or stop a prescribed medicine without consulting your healthcare professional.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVpiMFthIwAcmTdP-YDuj1eS5CS79xxClAvLVb_8St_6l2-lFO2z-IaM4R&s=10"
  },
  {
    icon: "❋",
    en: "Maintain Personal Hygiene",
    hi: "व्यक्तिगत स्वच्छता रखें",
    hg: "Personal hygiene maintain karo",
    desc: "Keep your body, clothes, and frequently used items clean.",
    dhi: "शरीर, कपड़ों और रोज़ इस्तेमाल की चीज़ों को साफ रखें।",
    dhg: "Body, clothes aur daily-use items clean rakho.",
    detail: "Everyday hygiene includes regular bathing, clean clothing, handwashing and keeping frequently used items clean. Simple habits can help reduce the spread of germs.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOLR20JNi18Pe1flJAahRwCqKNTY6rS6Hgt0QrvtGyL7RS2-mTfwhRSNcE&s=10"
  },
  {
    icon: "♡",
    en: "Don't Ignore Persistent Symptoms",
    hi: "लगातार बने लक्षणों को नज़रअंदाज़ न करें",
    hg: "Persistent symptoms ignore mat karo",
    desc: "Speak with a qualified healthcare professional about symptoms that persist or worry you.",
    dhi: "लगातार बने रहने वाले या परेशान करने वाले लक्षणों पर योग्य स्वास्थ्य विशेषज्ञ से बात करें।",
    dhg: "Symptoms continue hon ya concern ho toh qualified health professional se baat karo.",
    detail: "If a symptom continues, becomes concerning or affects everyday activities, seek advice from a qualified healthcare professional. Avoid relying only on online information for diagnosis or treatment.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuBHcN61Gj7d9FST4EiC0aeeuKGl4qSBks_2lsfO8WDBV21K8010sRqxNL&s=10"
  },
  {
    icon: "🌿",
    en: "Make Time to Relax",
    hi: "आराम के लिए समय निकालें",
    hg: "Relax karne ka time nikalo",
    desc: "Make room for hobbies, rest and activities you enjoy.",
    dhi: "अपने शौक, आराम और पसंदीदा गतिविधियों के लिए समय निकालें।",
    dhg: "Apne hobbies, rest aur favourite activities ke liye time nikalo.",
    detail: "Rest and enjoyable activities are important parts of a balanced routine. Reading, listening to music, spending time with people you trust or enjoying a hobby can help you unwind.",
    image: "https://thumbs.dreamstime.com/b/time-to-relax-vector-cartoon-illustration-simple-man-taking-nap-sofa-laying-relaxing-recharge-resting-theme-191982891.jpg"
  }
];

/* IMAGE URLS */
const insightImages = {
  "Heart Health Awareness": "https://merrillpt.com/wp-content/uploads/Blog-Heading-Graphics-1200x628-34.png",
  "World Diabetes Awareness": "https://myteampt.com/app/uploads/2020/12/DiabetesAwarenessMonth.jpg",
  "Mental Well-being": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTu9VXQbLXMmTJNqrbvmvrmXerYRPvoP9cFC2anHypSLa2aeKE9SmWS8ma8&s=10",
  "Importance of Vaccination": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4oasZOe-PNOtAf-wcfZWiLNK1EgNS8aTdqhpSjGnZaQ&s=10",
  "Seasonal Flu Prevention": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6PzLjjrrYakMD0NXNX0wiU0QoBZPgV-pZTkjDXWGvcg&s=10",
  "Women's Health Awareness": "",
  "Children's Nutrition": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV9pBvDZi9dTen_12TcgLYPTko5cVCu7yoPwBvEeXuYw&s=10",
  "Healthy Sleep Research": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpQGKZ_Qeh_MFMUN2LwbuiNNuk5_SCUYKkRiMWJBh5Jga-ARlGmuJ4-2Q&s=10",
  "Air Pollution & Lung Health": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQU-RMfh85gN3AesaMvTjM-TmhdMGAMw7HZ5QX6B4Z8Xw&s=10",
  "Food Safety Awareness": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGPtMRU4DMvf9wpdhzggCRrDVVYnHnawX3aULoJ41JsQtAajZ72LRYSV8&s=10",
  "Oral Health Awareness": "https://sa1s3optim.patientpop.com/assets/images/provider/photos/2287972.jpg",
  "Regular Health Check-ups": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxJfMwPwBT5OzxLuQASz-VeuDXEZXY3nXfMwZRhb8MXQ&s=10",

  "Stay Hydrated": "https://veganfirst.com/media/editorimages/internal%20FI%20main-min.jpg",
  "Keep a Sleep Routine": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHiLYc98qvACAow-L_7ThqDiOxZsmVg7shHksxE91rew&s=10",
  "Eat Balanced Meals": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUmbbF_sGjrHn4vt4K_MAoBlpJ4C6oc9xwdegAqt_JIQ&s=10",
  "Wash Hands Properly": "https://www.drkmh.com/images/blog_post/Blog-210-The-Importance-of-Washing-Hands.jpg",
  "Take Screen Breaks": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqu9avh0l7hNE6kpNbBl7M7RCZ4tgIaf-DF9_H0SqjiA&s=10",
  "Maintain Oral Hygiene": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRziUo_mHSIP1-E1dCnGchumxpUDTnx3ns7KIM4-UzmLg&s=10",
  "Stay Physically Active": "https://mir-s3-cdn-cf.behance.net/project_modules/1400/24841564176947.5acb0d22efefd.jpg",
  "Spend Time Outdoors Safely": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRu7XmabifuQV9N_aex_uxbPe5bQpNija-e_9_1u-GfDM2484IEOIws4rEA&s=10",
  "Organize Your Medicines": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVpiMFthIwAcmTdP-YDuj1eS5CS79xxClAvLVb_8St_6l2-lFO2z-IaM4R&s=10",
  "Maintain Personal Hygiene": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOLR20JNi18Pe1flJAahRwCqKNTY6rS6Hgt0QrvtGyL7RS2-mTfwhRSNcE&s=10",
  "Don't Ignore Persistent Symptoms": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuBHcN61Gj7d9FST4EiC0aeeuKGl4qSBks_2lsfO8WDBV21K8010sRqxNL&s=10",
  "Make Time to Relax": "https://thumbs.dreamstime.com/b/time-to-relax-vector-cartoon-illustration-simple-man-taking-nap-sofa-laying-relaxing-recharge-resting-theme-191982891.jpg"
};

const translations = {
  English: {
    tagline: "YOUR HEALTH, OUR PRIORITY",
    hello: "Hello",
    subtitle: "Take a little step towards a healthier day.",
    pill: "Stay Healthy · Stay Happy",
    menu: "MAIN MENU",
    dashboard: "Dashboard",
    medicines: "Medicine Tracker",
    reports: "Medical Reports",
    history: "Health History",
    family: "Family Profiles",
    assistant: "AI Health Assistant",
    profile: "My Profile",
    logout: "Logout",
    quick: "QUICK ACCESS",
    setReminder: "Set a Reminder",
    upload: "Upload a Report",
    previous: "Previous Records",
    ai: "AI Assistant",
    familyCard: "Family Profiles",
    myProfile: "My Profile",
    overview: "YOUR HEALTH AT A GLANCE",
    upcoming: "Upcoming Medicines",
    recent: "Recently Added Reports",
    viewAll: "View all",
    noMedicines: "No medicine reminders added yet.",
    noReports: "Your recent reports will appear here.",
    healthTip: "Health Tip of the Day",
    tip: "Small healthy habits, practised regularly, can make a positive difference.",
    markTaken: "Mark Taken",
    taken: "Taken",
    delete: "Delete",
    sectionSoon: "This section is being prepared and will be available in the next phase.",
    backHome: "Back to Dashboard",
    today: "Today",
    welcomeBack: "Have a lovely day!",
    demo: "Preview · Features will be connected in the next phase.",
    takenToday: "Taken today",
    pending: "Pending",
    total: "Total medicines",
    reportDemo: "No reports uploaded yet",
    allNews: "All Health News",
    allTips: "All Health Tips",
    readMore: "Read more",
    close: "Close",
    back: "Back",
    educational: "Educational awareness content",
    newsSubtitle: "Explore health awareness topics and useful information.",
    tipsSubtitle: "Simple habits that can support your everyday wellbeing."
  },
  Hindi: {
    tagline: "आपका स्वास्थ्य, हमारी प्राथमिकता",
    hello: "नमस्ते",
    subtitle: "स्वस्थ जीवन की ओर आज एक छोटा-सा कदम बढ़ाएँ।",
    pill: "स्वस्थ रहें · खुश रहें",
    menu: "मुख्य मेन्यू",
    dashboard: "डैशबोर्ड",
    medicines: "दवा प्रबंधन",
    reports: "चिकित्सा रिपोर्ट",
    history: "स्वास्थ्य इतिहास",
    family: "परिवार के सदस्य",
    assistant: "एआई स्वास्थ्य सहायक",
    profile: "मेरी प्रोफ़ाइल",
    logout: "लॉग आउट",
    quick: "त्वरित सुविधाएँ",
    setReminder: "दवा की याद दिलाएँ",
    upload: "रिपोर्ट अपलोड करें",
    previous: "पुराने रिकॉर्ड",
    ai: "एआई सहायक",
    familyCard: "परिवार के सदस्य",
    myProfile: "मेरी प्रोफ़ाइल",
    overview: "आपके स्वास्थ्य की एक झलक",
    upcoming: "आने वाली दवाएँ",
    recent: "हाल ही में जोड़ी गई रिपोर्टें",
    viewAll: "सभी देखें",
    noMedicines: "अभी तक दवा की कोई याद-दिहानी नहीं जोड़ी गई है।",
    noReports: "आपकी हाल की रिपोर्टें यहाँ दिखाई देंगी।",
    healthTip: "आज का स्वास्थ्य सुझाव",
    tip: "छोटी-छोटी अच्छी आदतें नियमित रूप से अपनाने से स्वास्थ्य बेहतर रखने में मदद मिल सकती है।",
    markTaken: "दवा ली",
    taken: "ले ली गई",
    delete: "हटाएँ",
    sectionSoon: "यह सुविधा तैयार की जा रही है और अगले चरण में उपलब्ध होगी।",
    backHome: "डैशबोर्ड पर वापस जाएँ",
    today: "आज",
    welcomeBack: "आपका दिन शुभ हो!",
    demo: "पूर्वावलोकन · सुविधाएँ अगले चरण में जोड़ी जाएँगी।",
    takenToday: "आज ली गईं",
    pending: "बाकी",
    total: "कुल दवाएँ",
    reportDemo: "अभी कोई रिपोर्ट अपलोड नहीं की गई है",
    allNews: "सभी स्वास्थ्य समाचार",
    allTips: "सभी स्वास्थ्य सुझाव",
    readMore: "और पढ़ें",
    close: "बंद करें",
    back: "वापस",
    educational: "शैक्षिक जागरूकता सामग्री",
    newsSubtitle: "स्वास्थ्य से जुड़ी उपयोगी जानकारी जानें।",
    tipsSubtitle: "रोज़मर्रा की सेहत के लिए आसान सुझाव।"
  }
};

function Dashboard({
  user,
  language,
  onLanguageChange,
  currentPage,
  onNavigate,
  onLogout
}) {
  const t = translations[language] || translations.English;
  const isHindi = language === "Hindi";
  const isHinglish = language === "Hinglish";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeCollection, setActiveCollection] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [pausedNews, setPausedNews] = useState(false);
  const [pausedTips, setPausedTips] = useState(false);

  const newsTrackRef = useRef(null);
  const tipsTrackRef = useRef(null);

  const [medicines, setMedicines] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    const refreshMedicines = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE) || "[]");
        if (Array.isArray(saved)) setMedicines(saved);
      } catch (error) {
        console.error("Medicine sync error:", error);
      }
    };

    window.addEventListener("medora-medicines-updated", refreshMedicines);
    window.addEventListener("storage", refreshMedicines);

    return () => {
      window.removeEventListener("medora-medicines-updated", refreshMedicines);
      window.removeEventListener("storage", refreshMedicines);
    };
  }, []);

  useEffect(() => {
    if (!("Notification" in window)) return;

    let lastCheckedAt = Date.now();

    const checkReminders = () => {
      const now = new Date();
      const currentDate = todayKey();

      if (Notification.permission !== "granted") {
        lastCheckedAt = now.getTime();
        return;
      }

      let savedMedicines = [];

      try {
        savedMedicines = JSON.parse(localStorage.getItem(STORE) || "[]");
      } catch (error) {
        console.error("Could not read medicines:", error);
        return;
      }

      if (!Array.isArray(savedMedicines)) return;

      savedMedicines.forEach((medicine) => {
        if (medicine.startDate && medicine.startDate > currentDate) return;
        if (medicine.endDate && medicine.endDate < currentDate) return;

        if (medicine.frequency === "Weekly" && medicine.startDate) {
          const start = new Date(medicine.startDate + "T00:00:00");
          const today = new Date(currentDate + "T00:00:00");
          const daysPassed = Math.floor(
            (today - start) / (1000 * 60 * 60 * 24)
          );
          if (daysPassed < 0 || daysPassed % 7 !== 0) return;
        }

        const times = medicine.times?.length
          ? medicine.times
          : medicine.time
            ? [medicine.time]
            : [];

        times.forEach((time) => {
          if (!time) return;

          const [hours, minutes] = time.split(":").map(Number);

          if (
            !Number.isInteger(hours) ||
            !Number.isInteger(minutes) ||
            hours < 0 || hours > 23 ||
            minutes < 0 || minutes > 59
          ) return;

          const scheduledAt = new Date(now);
          scheduledAt.setHours(hours, minutes, 0, 0);

          const isDue =
            scheduledAt.getTime() > lastCheckedAt &&
            scheduledAt.getTime() <= now.getTime();

          if (!isDue) return;

          const alreadyHandled = (medicine.history || []).some(
            (entry) =>
              entry.date === currentDate &&
              entry.time === time &&
              ["Taken", "Skipped"].includes(entry.status)
          );

          if (alreadyHandled) return;

          const notificationKey =
            `medora-notified-${currentDate}-${medicine.id}-${time}`;

          if (localStorage.getItem(notificationKey)) return;

          try {
            const notification = new Notification(
              "MEDORA Medicine Reminder",
              {
                body: `${medicine.name} · ${medicine.dose || ""}\n${
                  medicine.note || "It's time for your medicine."
                }`,
                tag: notificationKey
              }
            );

            notification.onclick = () => {
              window.focus();
              notification.close();
            };

            localStorage.setItem(notificationKey, "1");
          } catch (error) {
            console.error("Notification failed:", error);
          }
        });
      });

      lastCheckedAt = now.getTime();
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 5000);
    return () => window.clearInterval(timer);
  }, []);

  /* AUTO-SLIDE: NEWS */
  useEffect(() => {
    if (pausedNews || activeCollection) return;

    const timer = window.setInterval(() => {
      const track = newsTrackRef.current;
      if (!track) return;

      const card = track.querySelector(".health-carousel-card");
      if (!card) return;

      const gap = 18;
      const step = card.getBoundingClientRect().width + gap;
      const maxScroll = track.scrollWidth - track.clientWidth;

      if (track.scrollLeft >= maxScroll - 5) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [pausedNews, activeCollection]);

  /* AUTO-SLIDE: TIPS */
  useEffect(() => {
    if (pausedTips || activeCollection) return;

    const timer = window.setInterval(() => {
      const track = tipsTrackRef.current;
      if (!track) return;

      const card = track.querySelector(".health-carousel-card");
      if (!card) return;

      const gap = 18;
      const step = card.getBoundingClientRect().width + gap;
      const maxScroll = track.scrollWidth - track.clientWidth;

      if (track.scrollLeft >= maxScroll - 5) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4500);

    return () => window.clearInterval(timer);
  }, [pausedTips, activeCollection]);

  /* CLOSE POPUP WITH ESCAPE */
  useEffect(() => {
    if (!activeCollection) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setActiveCollection(null);
        setSelectedItem(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeCollection]);

  const firstName =
    user?.name?.trim()?.split(/\s+/)[0] ||
    (isHindi ? "मित्र" : "there");

  const displayName =
    isHindi && firstName.toLowerCase() === "aradhya"
      ? "आराध्या"
      : firstName;

  const takenToday = useMemo(
    () => medicines.filter(isTakenToday).length,
    [medicines]
  );

  const upcomingMedicines = useMemo(
    () =>
      medicines
        .filter((m) => !isTakenToday(m))
        .slice()
        .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
        .slice(0, 4),
    [medicines]
  );

  const navigation = [
    { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
    { id: "medicines", label: t.medicines, icon: Pill },
    { id: "reports", label: t.reports, icon: FileText },
    { id: "history", label: t.history, icon: HeartPulse },
    { id: "family", label: t.family, icon: Users },
    { id: "assistant", label: t.assistant, icon: Bot },
    { id: "my-profile", label: t.profile, icon: UserRound }
  ];

  const quickActions = [
    { id: "medicines", label: t.setReminder, icon: Pill, tone: "quick-card-dark" },
    { id: "reports", label: t.upload, icon: Upload, tone: "quick-card-light" },
    { id: "history", label: t.previous, icon: History, tone: "quick-card-light" },
    { id: "assistant", label: t.ai, icon: Bot, tone: "quick-card-dark" },
    { id: "family", label: t.familyCard, icon: Users, tone: "quick-card-light" },
    { id: "my-profile", label: t.myProfile, icon: UserRound, tone: "quick-card-light" }
  ];

  function navigate(page) {
    setSidebarOpen(false);
    setNotice("");
    onNavigate?.(page);
  }

  function deleteMedicine(id) {
    const confirmed = window.confirm(
      isHindi
        ? "क्या आप इस दवा को हटाना चाहते हैं?"
        : "Are you sure you want to delete this medicine?"
    );

    if (!confirmed) return;
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  }

  const dateText = new Date().toLocaleDateString(
    isHindi ? "hi-IN" : "en-IN",
    {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );

  const getTitle = (item) =>
    isHindi ? item.hi : isHinglish ? item.hg : item.en;

  const getDescription = (item) =>
    isHindi ? item.dhi : isHinglish ? item.dhg : item.desc;

  /* GET IMAGE USING ENGLISH TITLE */
  const getImage = (item) => insightImages[item.en] || "";

  function openCollection(type) {
    setSelectedItem(null);
    setActiveCollection(type);
    setPausedNews(true);
    setPausedTips(true);
  }

  function closeCollection() {
    setActiveCollection(null);
    setSelectedItem(null);
    setPausedNews(false);
    setPausedTips(false);
  }

  function moveCarousel(ref, direction) {
    const track = ref.current;
    if (!track) return;

    const card = track.querySelector(".health-carousel-card");
    if (!card) return;

    const step = card.getBoundingClientRect().width + 18;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function renderHealthCarousel(items, type, ref, paused, setPaused) {
    return (
      <section className={`health-content-section ${type === "news" ? "health-news-section" : "health-tips-section"}`}>
        <div className="health-section-heading">
          <div>
            <span className="section-tag">
              {type === "news"
                ? isHindi ? "स्वास्थ्य जागरूकता" : isHinglish ? "HEALTH JAANKARI" : "HEALTH AWARENESS"
                : isHindi ? "रोज़मर्रा की देखभाल" : isHinglish ? "DAILY CARE" : "DAILY WELLNESS"}
            </span>

            <h2>
              {type === "news"
                ? isHindi ? "स्वास्थ्य समाचार एवं जानकारी" : "Health News & Updates"
                : isHindi ? "स्वास्थ्य सुझाव" : "Health Tips"}
            </h2>

            <p>
              {type === "news"
                ? isHindi ? "स्वास्थ्य से जुड़ी उपयोगी और जागरूकता-आधारित जानकारी।" : isHinglish ? "Health se judi useful awareness updates." : "Useful awareness updates about health and wellbeing."
                : isHindi ? "छोटी और आसान आदतें, जो सेहत का ध्यान रखने में मदद करें।" : isHinglish ? "Chhoti aur easy habits jo health ka dhyan rakhne mein help karein." : "Small, practical habits that can support your wellbeing."}
            </p>
          </div>

          <div className="health-heading-actions">
            <span className="health-count">
              {items.length} {type === "news" ? isHindi ? "जानकारियाँ" : "Updates" : isHindi ? "सुझाव" : "Tips"}
            </span>

            <button
              className="health-view-all"
              onClick={() => openCollection(type)}
            >
              {t.viewAll} <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div
          className="health-carousel-shell"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <button
            className="health-carousel-arrow health-carousel-prev"
            onClick={() => moveCarousel(ref, -1)}
            aria-label="Previous cards"
          >
            <ChevronLeft size={21} />
          </button>

          <div className="health-carousel-track" ref={ref}>
            {items.map((item, index) => (
              <article
                className="health-info-card health-carousel-card"
                key={item.en}
                onClick={() => {
                  setActiveCollection(type);
                  setSelectedItem(index);
                  setPausedNews(true);
                  setPausedTips(true);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveCollection(type);
                    setSelectedItem(index);
                    setPausedNews(true);
                    setPausedTips(true);
                  }
                }}
              >
               <div className="health-card-image-placeholder">
  {getImage(item) && (
    <img
      src={getImage(item)}
      alt={getTitle(item)}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  )}

  <span className="health-card-number">
    {String(index + 1).padStart(2, "0")}
  </span>
</div>

<h3>{getTitle(item)}</h3>
<p>{getDescription(item)}</p>

<span className="health-card-read-more">
  {t.readMore} <ArrowRight size={14} />
</span>
              </article>
            ))}
          </div>

          <button
            className="health-carousel-arrow health-carousel-next"
            onClick={() => moveCarousel(ref, 1)}
            aria-label="Next cards"
          >
            <ChevronRight size={21} />
          </button>
        </div>

        <p className="health-content-note">
          {type === "news"
            ? isHindi ? "शैक्षिक जागरूकता सामग्री · यह लाइव समाचार फ़ीड नहीं है।" : isHinglish ? "Educational awareness content · Ye live news feed nahi hai." : "Educational awareness content · This is not a live news feed."
            : isHindi ? "ये सामान्य स्वास्थ्य सुझाव हैं और व्यक्तिगत चिकित्सकीय सलाह का विकल्प नहीं हैं।" : isHinglish ? "Ye general health tips hain, personal medical advice ka replacement nahi." : "These are general wellness tips, not a substitute for personal medical advice."}
        </p>
      </section>
    );
  }

  if (currentPage && currentPage !== "dashboard") {
    const active = navigation.find((item) => item.id === currentPage);
    const PageIcon = active?.icon || LayoutDashboard;

    return (
      <div className="dashboard-layout" lang={isHindi ? "hi" : "en"}>
        <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-brand">
            <span className="brand-mark">✦</span>
            <span>MEDORA</span>
            <button
              className="close-sidebar"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>

          <p className="sidebar-label">{t.menu}</p>

          <nav>
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${currentPage === item.id ? "active" : ""}`}
                  onClick={() => navigate(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <button className="logout-btn" onClick={onLogout}>
              <LogOut size={19} />
              {t.logout}
            </button>
          </div>
        </aside>

        <main className="main-area">
          <header className="topbar">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu />
            </button>

            <div className="topbar-brand">
              MEDORA <span>♡</span>
            </div>

            <div className="topbar-right">
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Hinglish">Hinglish</option>
              </select>

              <div className="user-mini">
                <span className="avatar">
                  <UserRound size={19} />
                </span>
                <strong>{user?.name || "User"}</strong>
              </div>
            </div>
          </header>

          <div className="page-content">
            {currentPage === "family" ? (
              <FamilyProfile />
            ) : currentPage === "medicines" ? (
              <MedicineTracker language={language} />
            ) : currentPage === "reports" ? (
              <MedicalReports language={language} />
            ) : currentPage === "assistant" ? (
              <MediiAssistant user={user} language={language} />
            ) : currentPage === "history" ? (
              <HealthHistory user={user} language={language} />
            ) : currentPage === "my-profile" ? (
              <MyProfile user={user} language={language} />
            ) : (
              <section className="coming-soon-card">
                <span className="coming-soon-icon">
                  <PageIcon size={34} />
                </span>
                <span className="section-tag">MEDORA</span>
                <h1>{active?.label || t.dashboard}</h1>
                <p>{t.sectionSoon}</p>
                <button
                  className="primary-btn"
                  onClick={() => navigate("dashboard")}
                >
                  <ArrowRight size={17} /> {t.backHome}
                </button>
              </section>
            )}
          </div>
        </main>
      </div>
    );
  }

  const collectionItems =
    activeCollection === "news" ? healthNews : healthTips;

  return (
    <div className="dashboard-layout" lang={isHindi ? "hi" : "en"}>
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">✦</span>
          <span>MEDORA</span>
          <button className="close-sidebar" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X />
          </button>
        </div>

        <p className="sidebar-label">{t.menu}</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentPage === item.id ? "active" : ""}`}
                onClick={() => navigate(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={19} />
            {t.logout}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
            <Menu />
          </button>

          <div className="topbar-motto">
            <Leaf size={17} />
            <span>
              {isHindi ? "आपका स्वास्थ्य, हमारी प्राथमिकता" : "Your Health, Our Priority"} ♡
            </span>
          </div>

          <div className="topbar-right">
            <label className="language-select">
              <span>◎</span>
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">हिन्दी</option>
                <option value="Hinglish">Hinglish</option>
              </select>
            </label>

            <div className="user-mini">
              <span className="avatar"><UserRound size={19} /></span>
              <strong>{user?.name || "User"}</strong>
            </div>
          </div>
        </header>

        <div className="page-content medora-home">
          {notice && (
            <div className="notice-bar" role="status">
              <CheckCircle2 size={17} />
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button>
            </div>
          )}

          <section className="medora-welcome">
            <div className="welcome-decoration welcome-leaf-one"><Leaf /></div>

            <div className="welcome-copy">
              <span className="welcome-eyebrow"><Sparkles size={14} /> {t.tagline} ♡</span>
              <h1>{t.hello}, {displayName}!</h1>
              <p>{t.subtitle}</p>
              <span className="welcome-pill">{t.pill}</span>
            </div>

        <img
  className="welcome-owl"
  src="/medora-banner.png"
  alt="MEDORA Banner"
/>

            <div className="welcome-note">
              <span className="welcome-note-icon"><HeartPulse size={22} /></span>
              <strong>{isHindi ? "स्वास्थ्य ही सबसे बड़ा धन है" : "Health is Wealth"}</strong>
              <small>{isHindi ? "अपना ध्यान रखें" : "Take care of yourself"} ♡</small>
            </div>

            <div className="welcome-date">
              <CalendarDays size={20} />
              <span><strong>{dateText}</strong><small>{t.welcomeBack}</small></span>
            </div>
          </section>

          <section className="quick-access-section">
            <div className="section-heading">
              <div>
                <span className="section-tag">{t.quick}</span>
                <h2>{isHindi ? "आपकी ज़रूरी सुविधाएँ" : "Everything you need, one tap away"}</h2>
              </div>
            </div>

            <div className="quick-access-grid">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    className={`quick-access-card ${action.tone}`}
                    onClick={() => navigate(action.id)}
                  >
                    <span className="quick-card-icon"><Icon size={25} /></span>
                    <span className="quick-card-label">{action.label}</span>
                    <ChevronRight className="quick-card-arrow" size={18} />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dashboard-content-grid">
            <article className="reference-card upcoming-card">
              <div className="reference-heading">
                <div className="heading-with-icon">
                  <span className="heading-icon"><Pill size={22} /></span>
                  <div><span className="section-tag">{t.overview}</span><h2>{t.upcoming}</h2></div>
                </div>
                <button onClick={() => navigate("medicines")}>{t.viewAll} <ArrowRight size={15} /></button>
              </div>

              {upcomingMedicines.length ? (
                upcomingMedicines.map((m) => (
                  <div className="home-medicine" key={m.id}>
                    <span className="medicine-symbol"><Pill size={19} /></span>
                    <div className="medicine-info">
                      <strong>{m.name}</strong>
                      <span><Clock size={13} />{m.times?.length ? m.times.join(", ") : m.time || "--:--"}</span>
                    </div>
                    <button className="home-pending" onClick={() => navigate("medicines")}>{t.viewAll}</button>
                    <button className="delete-medicine" onClick={() => deleteMedicine(m.id)} aria-label={t.delete}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <span className="empty-illustration"><Pill size={28} /></span>
                  <p>{t.noMedicines}</p>
                  <button className="text-action" onClick={() => navigate("medicines")}>{t.setReminder} <ArrowRight size={14} /></button>
                </div>
              )}

              <div className="medicine-summary">
                <span>{t.total}: <strong>{medicines.length}</strong></span>
                <span>{t.takenToday}: <strong>{takenToday}</strong></span>
              </div>
            </article>

            <article className="reference-card reports-card">
              <div className="reference-heading">
                <div className="heading-with-icon">
                  <span className="heading-icon"><ClipboardList size={22} /></span>
                  <div><span className="section-tag">{t.overview}</span><h2>{t.recent}</h2></div>
                </div>
                <button onClick={() => navigate("reports")}>{t.viewAll} <ArrowRight size={15} /></button>
              </div>

              <div className="report-preview">
                <span className="report-file-icon"><FileText size={26} /></span>
                <div><strong>{t.reportDemo}</strong><small>PDF · JPG · PNG</small></div>
                <Upload size={19} />
              </div>

              <button className="report-upload-action" onClick={() => navigate("reports")}>
                <Upload size={17} /> {t.upload}
              </button>
            </article>
          </section>

          {renderHealthCarousel(healthNews, "news", newsTrackRef, pausedNews, setPausedNews)}
          {renderHealthCarousel(healthTips, "tips", tipsTrackRef, pausedTips, setPausedTips)}

          <section className="emergency-card">
            <div className="emergency-heading">
              <span className="emergency-icon"><HeartPulse size={25} /></span>
              <div>
                <span className="feature-kicker">{isHindi ? "तुरंत सहायता" : isHinglish ? "JALDI MADAD" : "QUICK MEDICAL HELP"}</span>
                <h2>Emergency Assistance</h2>
                <p>{isHindi ? "आपात स्थिति में उपलब्ध आधिकारिक सहायता नंबर।" : isHinglish ? "Medical emergency mein official help numbers." : "Verified public emergency support numbers in India."}</p>
              </div>
            </div>

            <div className="emergency-number-grid">
              <a className="emergency-number" href="tel:112">
                <span>112</span><strong>{isHindi ? "राष्ट्रीय आपातकालीन सहायता" : "National Emergency Support"}</strong>
                <small>{isHindi ? "स्वास्थ्य सहित आपात सेवाएँ" : "Emergency response, including health"}</small>
                <b>{isHindi ? "कॉल करें" : "Call now"} <ArrowRight size={14} /></b>
              </a>
              <a className="emergency-number" href="tel:108">
                <span>108</span><strong>{isHindi ? "एम्बुलेंस सेवा" : "Ambulance Service"}</strong>
                <small>{isHindi ? "राज्य के अनुसार उपलब्धता" : "Availability may vary by state"}</small>
                <b>{isHindi ? "कॉल करें" : "Call now"} <ArrowRight size={14} /></b>
              </a>
              <a className="emergency-number" href="tel:102">
                <span>102</span><strong>{isHindi ? "राष्ट्रीय एम्बुलेंस सेवा" : "National Ambulance Service"}</strong>
                <small>{isHindi ? "मुख्यतः बुनियादी रोगी परिवहन" : "Primarily basic patient transport"}</small>
                <b>{isHindi ? "कॉल करें" : "Call now"} <ArrowRight size={14} /></b>
              </a>
            </div>

            <p className="emergency-disclaimer">
              {isHindi ? "गंभीर आपात स्थिति में 112 पर कॉल करें।" : "For an immediate emergency, call 112. Numbers 108/102 availability and services can vary by state."}
            </p>
          </section>

          <section className="health-summary-card">
            <div className="summary-title"><Activity size={22} /><h2>{isHindi ? "स्वास्थ्य सारांश" : "Health Summary"}</h2></div>
            <div className="summary-stats">
              <div><Pill /><strong>{medicines.length}</strong><small>{t.total}</small></div>
              <div><CheckCircle2 /><strong>{takenToday}</strong><small>{t.takenToday}</small></div>
              <div><ShieldCheck /><strong>{Math.max(medicines.length - takenToday, 0)}</strong><small>{t.pending}</small></div>
            </div>
            <button className="summary-link" onClick={() => navigate("history")}>{t.previous} <ArrowRight size={15} /></button>
          </section>

          <footer className="medora-footer">
            <Leaf size={20} />
            <span>{isHindi ? "आपका स्वस्थ रहना, हमारी प्राथमिकता है।" : "Your well-being, our priority."} ♡</span>
            <Leaf size={20} />
          </footer>
        </div>
      </main>

      {/* HEALTH NEWS / TIPS VIEW ALL POPUP */}
      {activeCollection && (
        <div
          className="health-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCollection();
          }}
        >
          <section className="health-modal" role="dialog" aria-modal="true">
            <div className="health-modal-header">
              <div>
                <span className="section-tag">MEDORA · {activeCollection === "news" ? "HEALTH AWARENESS" : "DAILY WELLNESS"}</span>
                <h2>
                  {selectedItem !== null
                    ? getTitle(collectionItems[selectedItem])
                    : activeCollection === "news" ? t.allNews : t.allTips}
                </h2>
                <p>
                  {selectedItem !== null
                    ? getDescription(collectionItems[selectedItem])
                    : activeCollection === "news" ? t.newsSubtitle : t.tipsSubtitle}
                </p>
              </div>

              <button className="health-modal-close" onClick={closeCollection} aria-label="Close popup">
                <X size={22} />
              </button>
            </div>

            {selectedItem !== null ? (
              <div className="health-detail-content">
                <div className="health-detail-image-placeholder">
                  {getImage(collectionItems[selectedItem]) && (
                    <img
                      src={getImage(collectionItems[selectedItem])}
                      alt={getTitle(collectionItems[selectedItem])}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>

                <span className="health-detail-label">
                  {activeCollection === "news" ? "HEALTH AWARENESS" : "DAILY WELLNESS"}
                </span>

                <h3>{getTitle(collectionItems[selectedItem])}</h3>
                <p>{collectionItems[selectedItem].detail}</p>

                <button
                  className="health-modal-back"
                  onClick={() => setSelectedItem(null)}
                >
                  <ChevronLeft size={17} /> {t.back}
                </button>
              </div>
            ) : (
              <div className="health-modal-grid">
                {collectionItems.map((item, index) => (
                  <button
                    className="health-modal-card"
                    key={item.en}
                    onClick={() => setSelectedItem(index)}
                  >
                    <div className="health-modal-card-image">
                      {getImage(item) && (
                        <img
                          src={getImage(item)}
                          alt={getTitle(item)}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    <span className="health-card-number">{String(index + 1).padStart(2, "0")}</span>
                    <h3>{getTitle(item)}</h3>
                    <p>{getDescription(item)}</p>
                    <span className="health-card-read-more">{t.readMore} <ArrowRight size={14} /></span>
                  </button>
                ))}
              </div>
            )}

            <div className="health-modal-footer">
              <span>{selectedItem !== null ? "MEDORA · Your Health, Our Priority" : `${collectionItems.length} ${activeCollection === "news" ? "updates" : "tips"}`}</span>
              <button onClick={closeCollection}>{t.close}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
