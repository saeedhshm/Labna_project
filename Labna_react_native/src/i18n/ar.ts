export const ar = {
  map: {
    hint: 'اضغط على الخريطة لتحديد المدخل.',
    selected: 'نقطة التوصيل المحددة: {{latitude}}، {{longitude}}',
    search: 'اعرض العنوان على الخريطة',
    reverse: 'اقترح عنوانًا للنقطة',
    current: 'استخدم موقعي الحالي',
    noResults: 'لم نجد عنوانًا مطابقًا.',
    loadError: 'تعذر تحميل الخريطة.',
    unavailable: 'البحث غير متاح. يمكنك كتابة العنوان وتحديد النقطة يدويًا.',
    gpsUnavailable: 'تعذر تحديد موقعك. اختر نقطة على الخريطة.',
  },
    tab: {
    home: 'الرئيسية',
    products: 'المنتجات',
    cart: 'السلة',
    more: 'المزيد',
  },
brand: {
  name: 'لبنة',
  tagline: 'طازة كل يوم',
},
action: {
  close: 'إغلاق',
},

quickAdd: {
  title: 'إضافة سريعة',
},
quantity: {
  title: 'الكمية',
  decrease: 'تقليل الكمية',
  increase: 'زيادة الكمية',
  value: 'الكمية {{count}}',
},
variant: {
  title: 'اختر العبوة',
  selected: 'محددة',
},

search: {
  prompt: 'بتدور على إيه؟',
  clear: 'مسح البحث',
  results: 'نتائج البحث',

  empty: {
    title: 'لا توجد منتجات مطابقة',
    message:
      'جرّب كلمة أخرى أو امسح الفلاتر الحالية.',
  },
},
home: {
  categories: 'الأقسام',
  featured: 'منتجات مختارة',
},
image: {
  loading: 'جارٍ تحميل الصورة',
  unavailable: 'الصورة غير متاحة',
},

favorites: {
  title: 'المفضلة',
  add: 'إضافة إلى المفضلة',
  remove: 'إزالة من المفضلة',
  browseProducts: 'تصفح المنتجات',
  empty: {
    title: 'لا توجد مفضلة بعد',
    message:
      'اضغط على القلب في أي منتج لحفظه هنا.',
  },
  persistenceError:
    'تعذر حفظ آخر تغيير في المفضلة على هذا الجهاز.',
},

price: {
  from: 'يبدأ من',
},

product: {
  add: 'إضافة',
  addToCart: 'أضف للسلة',
  ingredients: 'المكونات',
  open: 'فتح تفاصيل المنتج',
  storage: 'طريقة الحفظ',
  unavailable: 'غير متوفر',
},

data: {
  loading: 'جارٍ تحميل المنتجات…',
  retry: 'إعادة المحاولة',

  error: {
    title: 'تعذّر تحميل البيانات',
    general:
      'تعذّر الاتصال بالخادم. حاول مجددًا.',
    offline:
      'تحقق من اتصالك بالإنترنت وحاول مجددًا.',
  },
},

catalog: {
  title: 'المنتجات',
  count: '{{count}} منتج',
  offlineSavedData:
    'أنت غير متصل بالإنترنت. يتم عرض البيانات المحفوظة.',
},
cart: {
  added: 'تمت إضافة {{productName}} إلى السلة',
  availableUnits: '{{count}} وحدة متاحة',
  insufficientStock:
    'الكمية المطلوبة غير متوفرة في المخزون.',
  persistenceError:
    'تعذّر حفظ آخر تغييرات السلة على الجهاز.',
  priceUpdated: 'تم تحديث السعر',
  productRemoved:
    'هذا المنتج لم يعد موجودًا في الكتالوج',
  remove: 'حذف من السلة',
  reviewOrder: 'مراجعة الطلب التجريبي',
  title: 'السلة',
  total: 'الإجمالي',
  totalExcludesUnavailable:
    'الإجمالي لا يشمل العناصر غير المتاحة.',
  unavailableNotice:
    'بعض العناصر تغير توفرها. راجعها أو احذفها قبل متابعة الطلب.',
  units: 'عدد الوحدات',
  variantRemoved: 'هذه العبوة لم تعد موجودة',
  variantUnavailable:
    'هذه العبوة غير متاحة حاليًا',

  validation: {
    blocked:
      'توجد مشاكل في السلة يجب حلها قبل إتمام الطلب.',
    checking:
      'جارٍ التحقق من السلة مع المتجر...',
    failed:
      'تعذّر التحقق من السلة. حاول مجددًا.',
    offline:
      'تعذّر الوصول للمتجر. السلة محفوظة على هذا الجهاز فقط.',
    pending:
      'السلة لم يتم التحقق منها بعد.',
    ready:
      'تم التحقق من السلة — تم تأكيد الأسعار والمخزون.',
    serverTotal: 'الإجمالي مؤكَّد من المتجر.',
  },
},
empty: {
  title: 'السلة فارغة',
  message:
    'ابدأ بإضافة المنتجات والعبوات المناسبة لك.',
},
checkout: {
  title: 'مراجعة الطلب',
  checking: 'جارٍ التحقق من المتجر…',
  confirm: 'تأكيد الطلب',
  processing: 'جارٍ إنشاء الطلب…',
  products: 'المنتجات',
  quantity: 'الكمية: {{count}}',
  notes: 'ملاحظات اختيارية',
  notesHint: 'تُحفظ ضمن عنوان التوصيل.',

  address: {
    title: 'العنوان',
    empty:
      'لا توجد عناوين محفوظة. أضف عنوانًا من صفحة الحساب.',
    manage: 'إدارة العناوين',
  },

  contact: {
    title: 'بيانات التواصل',
    name: 'الاسم',
    phone: 'رقم الهاتف',
    email: 'البريد الإلكتروني (اختياري)',
  },

  payment: {
    title: 'طريقة الدفع',
    cod: 'الدفع عند الاستلام',
    card: 'بطاقة تجريبية',
  },

  status: {
    pending: 'بانتظار التأكيد',
    confirmed: 'مؤكد',
    preparing: 'قيد التحضير',
    ready: 'جاهز',
    outForDelivery: 'في الطريق',
    completed: 'مكتمل',
    cancelled: 'ملغي',
  },

  coupon: {
    title: 'كوبون الخصم',
    placeholder: 'LABNA10',
    hint:
      'يتم تطبيق الخصم من المتجر عند إنشاء الطلب.',
  },

  total: {
    items: 'إجمالي المنتجات',
    delivery: 'رسوم التوصيل',
    discount: 'الخصم',
    discountCoupon:
      'تم تطبيق الكوبون {{coupon}}.',
    couponIgnored:
      'لم يتم تطبيق الكوبون {{coupon}}.',
    payable: 'الإجمالي المستحق',
    pending:
      'تُحتسب رسوم التوصيل والخصم عند إنشاء الطلب.',
  },

  error: {
    cartChanged:
      'تغيّر السلة. تم تحديث الأسعار والتوفر.',
    configuration:
      'إعدادات المتجر غير صحيحة.',
    empty:
      'السلة فارغة. أضف منتجًا أولًا.',
    insufficientStock:
      'الكمية المطلوبة أكبر من المتوفر. عد إلى السلة.',
    invalidBranch:
      'الفرع المختار لا يستقبل الطلبات.',
    invalidContact:
      'راجع الاسم ورقم الهاتف.',
    missingAddress:
      'اختر عنوان التوصيل أولًا.',
    noPickupBranch:
      'لا يوجد فرع متاح للاستلام حاليًا.',
    offline:
      'تعذر الوصول إلى المتجر. لم يتم إنشاء أي طلب.',
    payment:
      'لم تُقبل عملية الدفع.',
    productUnavailable:
      'أحد المنتجات لم يعد متاحًا. عد إلى السلة.',
    rejected: 'تعذر إنشاء الطلب.',
    server:
      'تعذر إنشاء الطلب. حاول مرة أخرى.',
    sessionExpired:
      'انتهت جلستك. سجّل الدخول مرة أخرى.',
    variantUnavailable:
      'إحدى العبوات لم تعد متاحة. عد إلى السلة.',
  },
},
success: {
  title: 'تم بنجاح',
  heading: 'تم استلام طلبك',
  reference: 'الرقم المرجعي التجريبي',
  linkedAccount: 'تم ربط الطلب بحسابك.',
  summary: 'ملخص الطلب',
  itemQuantity: '{{variant}} × {{count}}',
  status: 'الحالة',
  home: 'العودة للرئيسية',
  products: 'متابعة تصفح المنتجات',
},
orders: {
  title: 'طلباتي',
  loading: 'جارٍ تحميل الطلبات…',
  items: 'المنتجات',
  loadMore: 'عرض المزيد',
  empty: {
    title: 'لا توجد طلبات',
    message:
      'طلباتك التي أنشأتها من التطبيق ستظهر هنا.',
  },
  detail: {
    title: 'تفاصيل الطلب',
    number: 'رقم الطلب',
    createdAt: 'تاريخ الطلب',
    status: 'حالة الطلب',
    noTimeline: 'لم تتغير الحالة بعد.',
    byStaff: 'بواسطة المتجر',
    payment: 'الدفع',
    paymentStatus: 'حالة الدفع',
  },
  payment: {
    pending: 'بانتظار الدفع',
    paid: 'مدفوع',
    failed: 'فشل الدفع',
  },
  cancel: {
    action: 'إلغاء الطلب',
    confirmAction: 'إلغاء الطلب',
    confirmTitle: 'إلغاء الطلب',
    confirmMessage:
      'سيتم إلغاء الطلب {{orderNumber}} ولا يمكن التراجع عن ذلك.',
    dismissAction: 'الاحتفاظ بالطلب',
    progress: 'جارٍ الإلغاء…',
    failed: 'تعذر إلغاء الطلب. حاول مرة أخرى.',
    notCancellable:
      'لم يعد من الممكن إلغاء هذا الطلب لأنه تجاوز مرحلة الانتظار.',
  },
  error: {
    notFound: 'الطلب غير موجود.',
    server:
      'تعذر تحميل الطلبات. حاول مرة أخرى.',
  },
},
more: {
  title: 'المزيد',
  intro:
    'اعرف المزيد عن لبنة، واختر لغتك، واستكشف مواقع الفروع التجريبية.',
  language: 'لغة التطبيق',
  explore: 'استكشف',
  aboutLabna: 'عن لبنة',
  branches: 'الفروع',
  contact: 'تواصل معنا',
  demo: {
    section: 'عن النسخة',
    message:
      'الأسعار والمخزون والطلبات تأتي من متجر لبنة. الطلبات التي تُنشئها سجلات حقيقية يراها المتجر.',
  },
  version: 'الإصدار',
},
language: {
  arabic: 'العربية',
  english: 'الإنجليزية',
},
branches: {
  title: 'الفروع',
  location: 'الموقع',
  directions: 'فتح الاتجاهات',
  hours: 'مواعيد العمل',
  contact: 'الاتصال بالفرع',
  phoneUnavailable:
    'لا يوجد رقم هاتف منشور لهذا الفرع.',
  empty: {
    title: 'لا توجد فروع',
    message: 'ستظهر الفروع هنا عند توفرها.',
  },
},
weekday: {
  monday: 'الاثنين',
  tuesday: 'الثلاثاء',
  wednesday: 'الأربعاء',
  thursday: 'الخميس',
  friday: 'الجمعة',
  saturday: 'السبت',
  sunday: 'الأحد',
},
about: {
  lead: 'الألبان أقرب، والمعلومة أوضح.',
  body:
    'صُممت لبنة لتقديم كتالوج ألبان واضح وهادئ، مع معلومات العبوات والأسعار والتوفر في مكان واحد.',
  catalog: {
    title: 'كتالوج ألبان بسيط',
    message:
      'تصفح الأقسام والمنتجات والعبوات، ثم جرّب إضافة اختياراتك إلى السلة.',
  },
  bilingual: {
    title: 'تجربة ثنائية اللغة',
    message:
      'يمكن تبديل واجهة التطبيق كاملة بين العربية والإنجليزية مع دعم اتجاه القراءة المناسب.',
  },
  demo: {
    title: 'عن هذه النسخة',
    message:
      'المنتجات والأسعار والمخزون تقدمها واجهة المتجر، وتُسجَّل الطلبات هناك. أما مواقع الفروع وبيانات التواصل فهي توضيحية.',
  },
},
contact: {
  heading: 'يسعدنا التواصل معك',
  message:
    'هذه النسخة مخصصة لاستعراض تجربة التطبيق، ولا ترتبط حاليًا بخدمة عملاء فعلية.',
  demoMessage:
    'لن نعرض بريدًا أو رقمًا وهميًا. ستُفعّل وسائل التواصل عندما تتوفر بيانات رسمية حقيقية.',
},
account: {
  title: 'الحساب',
  manage: 'إدارة الحساب',
  profile: 'الملف الشخصي',
  editProfile: 'تعديل الملف الشخصي',
  addresses: 'العناوين المحفوظة',
  changePassword: 'تغيير كلمة المرور',
  cancel: 'إلغاء',
  save: 'حفظ',
  currentPassword: 'كلمة المرور الحالية',
  newPassword: 'كلمة المرور الجديدة',
  confirmPassword: 'تأكيد كلمة المرور الجديدة',
  passwordInvalidatesSession:
    'بعد تغيير كلمة المرور سيتم تسجيل خروجك من هذا الجهاز والأجهزة الأخرى.',
  passwordMismatch: 'كلمتا المرور غير متطابقتين.',
  passwordTooLong:
    'يجب ألا تزيد كلمة المرور الجديدة عن 200 حرف.',
  passwordTooShort:
    'يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.',
},
recentlyViewed: {
  title: 'شوهدت مؤخرًا',
  browseProducts: 'تصفح المنتجات',
  viewAll: 'عرض الكل',
  empty: {
    title: 'لا توجد منتجات شوهدت مؤخرًا',
    message:
      'افتح تفاصيل أي منتج ليظهر هنا لاحقًا.',
  },
},
addresses: {
  title: 'العناوين',
  default: 'افتراضي',
  add: 'إضافة عنوان',
  edit: 'تعديل',
  delete: 'حذف',
  setDefault: 'تعيين كافتراضي',
  cancel: 'إلغاء',
  save: 'حفظ',
  loading: 'جارٍ تحميل العناوين...',
  saved: 'تم حفظ العنوان.',
  deleted: 'تم حذف العنوان.',
  defaultUpdated: 'تم تحديث العنوان الافتراضي.',
  label: 'اسم العنوان',
  city: 'المدينة',
  area: 'المنطقة',
  street: 'الشارع',
  building: 'المبنى',
  floor: 'الدور',
  apartment: 'الشقة',
  recipientName: 'اسم المستلم',
  phoneNumber: 'رقم الهاتف',
  notes: 'ملاحظات إضافية',
  makeDefault: 'اجعله العنوان الافتراضي',
  makeDefaultHint:
    'سيُقترح هذا العنوان تلقائيًا عند إتمام الطلب لاحقًا.',
  empty: {
    title: 'لا توجد عناوين محفوظة',
    message:
      'أضف عنوانًا ليصبح جاهزًا للاستخدام عند إتمام الطلب.',
  },
  form: {
    addTitle: 'إضافة عنوان',
    editTitle: 'تعديل العنوان',
  },
  section: {
    details: 'تفاصيل العنوان',
    contact: 'بيانات التواصل',
    notes: 'ملاحظات إضافية',
  },
  deleteConfirmation: {
    title: 'حذف العنوان؟',
    message: 'سيتم حذف هذا العنوان من حسابك.',
    action: 'حذف العنوان',
  },
  error: {
    labelRange:
      'أدخل اسم العنوان من 1 إلى 80 حرفًا.',
    cityAreaRange:
      'أدخل من حرفين إلى 100 حرف.',
    streetRange:
      'أدخل اسم الشارع من 3 إلى 200 حرف.',
    buildingRange:
      'أدخل رقم المبنى من 1 إلى 50 حرفًا.',
    optionalMax: 'أدخل 50 حرفًا كحد أقصى.',
    notesMax:
      'أدخل 500 حرف كحد أقصى للملاحظات.',
    recipientRange:
      'أدخل اسم المستلم من حرفين إلى 120 حرفًا.',
    phoneInvalid:
      'أدخل رقم هاتف دولي يبدأ بعلامة +.',
  },
},
profile: {
  error: {
    nameRange:
      'أدخل اسمًا من حرفين إلى 120 حرفًا.',
    phoneInvalid:
      'أدخل رقم هاتف دولي يبدأ بعلامة +.',
    emailInvalid:
      'أدخل بريدًا إلكترونيًا صالحًا.',
  },
},
category: {
  all: 'الكل',
},
filters: {
  clear: 'مسح الفلاتر',
},
sort: {
  title: 'ترتيب',
  featured: 'المميزة أولًا',
  name: 'الاسم',
  priceLow: 'السعر: من الأقل',
  priceHigh: 'السعر: من الأعلى',
},
  navigation: {
    foundationReady: 'تم إعداد التنقل',
  },

    auth : {
        restoring: 'جارٍ استعادة الجلسة...',
        mode: 'وضع الحساب',
        name: 'الاسم',
        phone: 'رقم الهاتف',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        logout: 'تسجيل الخروج',
        login: {
          title: 'تسجيل الدخول',
          subtitle:
            'ادخل إلى حسابك لمتابعة طلباتك لاحقاً.',
          action: 'تسجيل الدخول',
        },
        register: {
          title: 'حساب جديد',
          subtitle:
            'أنشئ حساب لبنة لحفظ بياناتك بأمان.',
          action: 'إنشاء الحساب',
        },
        error: {
          configuration:
            'إعدادات الاتصال غير صحيحة.',
          duplicateAccount:
            'يوجد حساب بهذا البريد الإلكتروني بالفعل.',
          expiredSession:
            'انتهت الجلسة. سجّل الدخول مرة أخرى.',
          invalidCredentials:
            'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
          invalidCurrentPassword:
            'كلمة المرور الحالية غير صحيحة.',
          network:
            'تعذر الاتصال بالخادم. حاول مرة أخرى.',
          passwordReuse:
            'يجب أن تختلف كلمة المرور الجديدة عن الحالية.',
          server:
            'الخدمة غير متاحة حالياً.',
          unauthorized:
            'يلزم تسجيل الدخول للمتابعة.',
          validation:
            'راجع البيانات المدخلة وحاول مرة أخرى.',
        },
        validation : {
              nameTooShort:
        'الاسم يجب أن يحتوي على حرفين على الأقل',
      invalidPhone:
        'أدخل رقم الهاتف بالصيغة الدولية',
      invalidEmail:
        'أدخل بريدًا إلكترونيًا صحيحًا',
      passwordTooShort:
        'كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل',
      passwordMismatch:
        'كلمتا المرور غير متطابقتين',
        }
    }
}
