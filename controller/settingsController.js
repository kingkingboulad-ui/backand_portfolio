const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const SETTINGS_PATH = path.join(__dirname, '..', 'db', 'settings.json');

const DEFAULT_SETTINGS = {
  hero: {
    badge: 'متاح لمشاريع جديدة',
    titleLine1: 'أصمم وأبني',
    titleLine2: 'تجارب رقمية مذهلة',
    subtitle: 'مطور Full-Stack متخصص في تحويل الأفكار المعقدة إلى تطبيقات ويب بسيطة، سريعة، وذات واجهات مستخدم احترافية.',
    projectsCount: '+3',
    yearsCount: '+1',
    satisfaction: '100%',
  },
  about: {
    name: 'عبد الرزاق بولاد',
    location: 'الجزائر',
    specialty: 'Full-Stack Developer',
    languages: 'العربية، الفرنسية، الإنجليزية',
    email: 'bouladabedlrazak@gmail.com',
    status: 'متاح للعمل الحر',
    bio1: 'مطور Full-Stack شغوف ببناء تجارب ويب استثنائية. أجمع بين الإبداع في التصميم والدقة في البرمجة لتقديم حلول رقمية متكاملة تحقق أهداف الأعمال.',
    bio2: 'أؤمن بأن التصميم الجيد ليس مجرد مظهر جميل، بل تجربة مستخدم سلسة تحقق أهداف المشروع وتفوق توقعات العملاء. أسعى دائماً لمواكبة أحدث التقنيات وأفضل الممارسات في领域.',
    yearsExperience: '+1',
    projectsCompleted: '+3',
    coffeeCups: '+500',
    workingHours: '+1000',
    completionRate: '100%',
  },
  contact: {
    email: 'bouladabedlrazak@gmail.com',
    phone: '+123 456 789',
    location: 'الجزائر',
    github: '#',
    linkedin: '#',
    twitter: '#',
  },
};

function readSettings() {
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      const data = fs.readFileSync(SETTINGS_PATH, 'utf-8');
      const parsed = JSON.parse(data);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    logger.error('Error reading settings:', err);
  }
  return DEFAULT_SETTINGS;
}

function writeSettings(settings) {
  try {
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), 'utf-8');
    return true;
  } catch (err) {
    logger.error('Error writing settings:', err);
    return false;
  }
}

exports.getSettings = (req, res) => {
  try {
    const settings = readSettings();
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في جلب الإعدادات' });
  }
};

exports.updateSettings = (req, res) => {
  try {
    const current = readSettings();
    const updated = { ...current, ...req.body };

    if (!writeSettings(updated)) {
      return res.status(500).json({ success: false, message: 'خطأ في حفظ الإعدادات' });
    }

    res.json({ success: true, data: updated, message: 'تم حفظ الإعدادات بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في تحديث الإعدادات' });
  }
};
