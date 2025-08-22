interface ChatResponse {
  response: string;
  suggestions?: string[];
}

const CHAT_RESPONSES: Record<string, ChatResponse> = {
  greetings: {
    response: "Hello! I'm your MedAI Assistant. I'm here to help you manage your health and medications. How can I assist you today?",
    suggestions: ["Set a reminder", "Emergency help", "Upload report", "Blood donation"]
  },
  
  reminders: {
    response: "I can help you set up medicine reminders! You can add reminders for your medications with specific times and dosages in the Reminders section.",
    suggestions: ["Add new reminder", "View reminders", "Medicine schedule"]
  },
  
  emergency: {
    response: "For medical emergencies, please call your local emergency number immediately. You can also add emergency contacts in the Emergency Help section for quick access.",
    suggestions: ["Add emergency contact", "View contacts", "Health tips"]
  },
  
  reports: {
    response: "You can upload and manage your health reports in the Reports section. This helps keep all your medical documents organized in one place.",
    suggestions: ["Upload report", "View reports", "Medical history"]
  },
  
  prescriptions: {
    response: "The Prescription Scanner can help you digitize your prescriptions. Simply take a photo and I'll extract the medicine information for you.",
    suggestions: ["Scan prescription", "View scanned prescriptions", "Medicine info"]
  },
  
  donation: {
    response: "Blood donation saves lives! You can register as a donor in the Blood Donation section and help connect with people who need blood.",
    suggestions: ["Register as donor", "Find donors", "Donation info"]
  },
  
  health_tips: {
    response: "Here are some general health tips: Stay hydrated, exercise regularly, maintain a balanced diet, get adequate sleep, and don't skip your medications!",
    suggestions: ["Medicine reminders", "Health tracking", "More tips"]
  },
  
  medicine_info: {
    response: "I can provide general information about medications, but always consult your doctor or pharmacist for specific medical advice about your prescriptions.",
    suggestions: ["Set reminder", "Scan prescription", "Upload report"]
  },
  
  default: {
    response: "I'm here to help with your health management needs. You can ask me about medicine reminders, emergency contacts, health reports, prescriptions, or blood donation.",
    suggestions: ["Medicine reminders", "Emergency help", "Upload reports", "Blood donation"]
  }
};

export const getChatbotResponse = (userMessage: string): ChatResponse => {
  const message = userMessage.toLowerCase().trim();
  
  // Greeting patterns
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)/.test(message)) {
    return CHAT_RESPONSES.greetings;
  }
  
  // Reminder patterns
  if (/reminder|medicine|medication|pill|drug|dose/.test(message)) {
    return CHAT_RESPONSES.reminders;
  }
  
  // Emergency patterns
  if (/emergency|urgent|help|pain|sick|hospital/.test(message)) {
    return CHAT_RESPONSES.emergency;
  }
  
  // Report patterns
  if (/report|document|upload|file|test result|lab/.test(message)) {
    return CHAT_RESPONSES.reports;
  }
  
  // Prescription patterns
  if (/prescription|scan|camera|photo|ocr/.test(message)) {
    return CHAT_RESPONSES.prescriptions;
  }
  
  // Donation patterns
  if (/blood|donation|donor|donate/.test(message)) {
    return CHAT_RESPONSES.donation;
  }
  
  // Health tips patterns
  if (/tip|advice|health|wellness|diet|exercise/.test(message)) {
    return CHAT_RESPONSES.health_tips;
  }
  
  // Medicine info patterns
  if (/information|about|what is|how to/.test(message)) {
    return CHAT_RESPONSES.medicine_info;
  }
  
  return CHAT_RESPONSES.default;
};