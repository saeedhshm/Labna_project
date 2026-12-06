export const en = {
  map: {
    hint: 'Tap the map to mark the entrance.',
    selected: 'Selected delivery pin: {{latitude}}, {{longitude}}',
    search: 'Find address on map',
    reverse: 'Suggest address for pin',
    current: 'Use my current location',
    noResults: 'No matching address.',
    loadError: 'Could not load the map.',
    unavailable: 'Lookup unavailable. Enter the address and choose a point manually.',
    gpsUnavailable: 'Location unavailable. Choose a point on the map.',
  },
  image: {
    loading: 'Loading image',
    unavailable: 'Image unavailable',
  },
  
  favorites: {
    title: 'Favorites',
    add: 'Add to favorites',
    remove: 'Remove from favorites',
    browseProducts: 'Browse products',
    empty: {
      title: 'No favorites yet',
      message:
        'Tap the heart on any product to save it here.',
    },
    persistenceError:
      'Could not save the latest favorites change on this device.',
  },
  
  price: {
    from: 'From',
  },
  action: {
    close: 'Close',
  },

  quickAdd: {
    title: 'Quick add',
  },

  quantity: {
    title: 'Quantity',
    decrease: 'Decrease quantity',
    increase: 'Increase quantity',
    value: 'Quantity {{count}}',
  },

  variant: {
    title: 'Choose a pack',
    selected: 'Selected',
  },
  
  search: {
    prompt:
      'What are you looking for?',
    clear: 'Clear search',
    results: 'Search results',
  
    empty: {
      title: 'No matching products',
      message:
        'Try another term or clear the current filters.',
    },
  },
  home: {
    categories: 'Categories',
    featured: 'Featured products',
  },
  product: {
    add: 'Add',
    addToCart: 'Add to cart',
    ingredients: 'Ingredients',
    open: 'Open product details',
    storage: 'Storage',
    unavailable: 'Unavailable',
  },
  brand: {
  name: 'Labna',
  tagline: 'Fresh every day',
},

data: {
  loading: 'Loading catalog…',
  retry: 'Try again',

  error: {
    title: 'Unable to load data',
    general:
      'Unable to reach the server. Please try again.',
    offline:
      'Check your internet connection and try again.',
  },
},

  catalog: {
    title: 'Products',
    count: '{{count}} products',
    offlineSavedData:
      "You're offline. Showing saved data.",
  },

  cart: {
    added: '{{productName}} added to cart',
    availableUnits:
      '{{count}} units available',
    insufficientStock:
      'The requested quantity is not available in stock.',
    persistenceError:
      'The latest cart changes could not be saved on this device.',
    priceUpdated: 'Price updated',
    productRemoved:
      'This product is no longer in the catalog',
    remove: 'Remove from cart',
    reviewOrder: 'Review demo order',
    title: 'Cart',
    total: 'Total',
    totalExcludesUnavailable:
      'The total excludes unavailable items.',
    unavailableNotice:
      'Some items changed availability. Review or remove them before continuing.',
    units: 'Units',
    variantRemoved:
      'This pack is no longer listed',
    variantUnavailable:
      'This pack is currently unavailable',

    validation: {
      blocked:
        'Some cart items must be fixed before checkout.',
      checking:
        'Checking your cart with the store...',
      failed:
        'The cart could not be checked. Try again.',
      offline:
        'The store is unreachable. The cart is saved on this device only.',
      pending:
        'The cart has not been checked yet.',
      ready:
        'Cart checked — prices and stock confirmed.',
      serverTotal:
        'Total confirmed by the store.',
    },
  },

  empty: {
    title: 'Your cart is empty',
    message:
      'Start by adding the products and pack sizes you like.',
  },

  checkout: {
    title: 'Review order',
    checking: 'Checking with the store…',
    confirm: 'Place order',
    processing: 'Creating your order…',
    products: 'Products',
    quantity: 'Quantity: {{count}}',
    notes: 'Optional notes',
    notesHint:
      'Saved with your delivery address.',

    address: {
      title: 'Delivery address',
      empty:
        'No saved addresses yet. Add one from your account.',
      manage: 'Manage addresses',
    },

    contact: {
      title: 'Contact details',
      name: 'Name',
      phone: 'Phone number',
      email: 'Email (optional)',
    },

    payment: {
      title: 'Payment',
      cod: 'Cash on delivery',
      card: 'Demo card',
    },

    status: {
      pending: 'Awaiting confirmation',
      confirmed: 'Confirmed',
      preparing: 'Preparing',
      ready: 'Ready',
      outForDelivery: 'Out for delivery',
      completed: 'Completed',
      cancelled: 'Cancelled',
    },

    coupon: {
      title: 'Discount coupon',
      placeholder: 'Enter a code',
      hint:
        'The store applies any discount when the order is created.',
    },

    total: {
      items: 'Items subtotal',
      delivery: 'Delivery',
      discount: 'Discount',
      discountCoupon:
        'Coupon {{coupon}} applied.',
      couponIgnored:
        'Coupon {{coupon}} was not applied.',
      payable: 'Total to pay',
      pending:
        'Delivery and any discount are confirmed when the order is created.',
    },

    error: {
      cartChanged:
        'The cart changed. Prices and availability were refreshed.',
      configuration:
        'The store is not configured correctly.',
      empty:
        'Your cart is empty. Add a product first.',
      insufficientStock:
        'The requested quantity exceeds the available stock. Return to the cart.',
      invalidBranch:
        'The selected branch is not accepting orders.',
      invalidContact:
        'Check the name and phone number.',
      missingAddress:
        'Choose a delivery address first.',
      noPickupBranch:
        'No pickup branch is currently available.',
      offline:
        'The store is unreachable. No order was created.',
      payment:
        'The payment was not accepted.',
      productUnavailable:
        'A product is no longer available. Return to the cart.',
      rejected:
        'The order could not be created.',
      server:
        'The order could not be created. Try again.',
      sessionExpired:
        'Your session expired. Please sign in again.',
      variantUnavailable:
        'A selected pack is no longer available. Return to the cart.',
    },
  },

  success: {
    title: 'Success',
    heading: 'Order received',
    reference: 'Order number',
    linkedAccount:
      'The order is linked to your account.',
    summary: 'Order summary',
    itemQuantity: '{{variant}} × {{count}}',
    status: 'Status',
    home: 'Back to home',
    products: 'Continue browsing products',
  },

  orders: {
    title: 'My Orders',
    loading: 'Loading your orders…',
    items: 'Items',
    loadMore: 'Load more',
    empty: {
      title: 'No orders yet',
      message:
        'Orders you place in the app will appear here.',
    },
    detail: {
      title: 'Order details',
      number: 'Order number',
      createdAt: 'Ordered',
      status: 'Status',
      noTimeline:
        'The status has not changed yet.',
      byStaff: 'By the store',
      payment: 'Payment',
      paymentStatus: 'Payment status',
    },
    payment: {
      pending: 'Awaiting payment',
      paid: 'Paid',
      failed: 'Payment failed',
    },
    cancel: {
      action: 'Cancel order',
      confirmAction: 'Cancel order',
      confirmTitle: 'Cancel this order?',
      confirmMessage:
        'Order {{orderNumber}} will be cancelled. This cannot be undone.',
      dismissAction: 'Keep order',
      progress: 'Cancelling…',
      failed:
        'The order could not be cancelled. Try again.',
      notCancellable:
        'This order can no longer be cancelled because it has moved past the pending stage.',
    },
    error: {
      notFound:
        'That order could not be found.',
      server:
        'Could not load your orders. Try again.',
    },
  },

  more: {
    title: 'More',
    intro:
      'Learn about Labna, choose your language and explore demo branch locations.',
    language: 'App language',
    explore: 'Explore',
    aboutLabna: 'About Labna',
    branches: 'Branches',
    contact: 'Contact us',
    demo: {
      section: 'About this version',
      message:
        'Prices, stock and orders come from the Labna store. Orders you place are real records the store can see.',
    },
    version: 'Version',
  },

  language: {
    arabic: 'Arabic',
    english: 'English',
  },

  branches: {
    title: 'Branches',
    location: 'Location',
    directions: 'Open directions',
    hours: 'Opening hours',
    contact: 'Contact the branch',
    phoneUnavailable:
      'No phone number is published for this branch.',
    empty: {
      title: 'No branches',
      message:
        'Branches will appear here when available.',
    },
  },

  weekday: {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday',
  },

  about: {
    lead: 'Dairy closer, details clearer.',
    body:
      'Labna is designed as a clear, calm dairy catalog with pack, price and availability information in one place.',
    catalog: {
      title: 'A simple dairy catalog',
      message:
        'Browse categories, products and pack sizes, then try adding selections to your cart.',
    },
    bilingual: {
      title: 'A bilingual experience',
      message:
        'The complete interface switches between Arabic and English with the appropriate reading direction.',
    },
    demo: {
      title: 'About this build',
      message:
        'Products, prices and stock are served by the store API and orders are recorded there. Branch locations and contact details are illustrative.',
    },
  },

  contact: {
    heading: 'We would love to hear from you',
    message:
      'This version demonstrates the app experience and is not currently connected to a real customer service channel.',
    demoMessage:
      'We do not show a fake email or phone number. Contact options will be enabled when official details are available.',
  },

  account: {
    title: 'Account',
    manage: 'Manage account',
    profile: 'Profile',
    editProfile: 'Edit profile',
    addresses: 'Saved addresses',
    changePassword: 'Change password',
    cancel: 'Cancel',
    save: 'Save',
    currentPassword: 'Current password',
    newPassword: 'New password',
    confirmPassword: 'Confirm new password',
    passwordInvalidatesSession:
      'Changing your password signs you out on this device and other sessions.',
    passwordMismatch:
      'The new passwords do not match.',
    passwordTooLong:
      'New password must be 200 characters or fewer.',
    passwordTooShort:
      'New password must be at least 8 characters.',
  },

  recentlyViewed: {
    title: 'Recently viewed',
    browseProducts: 'Browse products',
    viewAll: 'View all',
    empty: {
      title: 'No recently viewed products',
      message:
        'Open any product details to see it here later.',
    },
  },

  addresses: {
    title: 'Addresses',
    default: 'Default',
    add: 'Add address',
    edit: 'Edit',
    delete: 'Delete',
    setDefault: 'Set as default',
    cancel: 'Cancel',
    save: 'Save',
    loading: 'Loading addresses...',
    saved: 'Address saved.',
    deleted: 'Address deleted.',
    defaultUpdated:
      'Default address updated.',
    label: 'Address label',
    city: 'City',
    area: 'Area',
    street: 'Street',
    building: 'Building',
    floor: 'Floor',
    apartment: 'Apartment',
    recipientName: 'Recipient name',
    phoneNumber: 'Phone number',
    notes: 'Additional notes',
    makeDefault: 'Make default address',
    makeDefaultHint:
      'This address will be suggested automatically at checkout later.',
    empty: {
      title: 'No saved addresses',
      message:
        'Add an address so it is ready when you check out.',
    },
    form: {
      addTitle: 'Add address',
      editTitle: 'Edit address',
    },
    section: {
      details: 'Address details',
      contact: 'Contact details',
      notes: 'Additional notes',
    },
    deleteConfirmation: {
      title: 'Delete address?',
      message:
        'This address will be removed from your account.',
      action: 'Delete address',
    },
    error: {
      labelRange:
        'Enter an address label between 1 and 80 characters.',
      cityAreaRange:
        'Enter between 2 and 100 characters.',
      streetRange:
        'Enter a street between 3 and 200 characters.',
      buildingRange:
        'Enter a building number between 1 and 50 characters.',
      optionalMax:
        'Enter at most 50 characters.',
      notesMax:
        'Enter at most 500 characters for the notes.',
      recipientRange:
        'Enter a recipient name between 2 and 120 characters.',
      phoneInvalid:
        'Enter an international phone number starting with +.',
    },
  },

  profile: {
    error: {
      nameRange:
        'Enter a name between 2 and 120 characters.',
      phoneInvalid:
        'Enter an international phone number starting with +.',
      emailInvalid:
        'Enter a valid email address.',
    },
  },

  category: {
    all: 'All',
  },

  filters: {
    clear: 'Clear filters',
  },

  sort: {
    title: 'Sort',
    featured: 'Featured first',
    name: 'Name',
    priceLow: 'Price: low to high',
    priceHigh: 'Price: high to low',
  },

    tab: {
    home: 'Home',
    products: 'Products',
    cart: 'Cart',
    more: 'More',
  },

  navigation: {
    foundationReady: 'Navigation is ready',
  },

  auth: {
    restoring: 'Restoring session...',
    mode: 'Account mode',
    name: 'Name',
    phone: 'Phone number',
    email: 'Email',
    password: 'Password',
    logout: 'Sign out',
    login: {
      title: 'Sign in',
      subtitle:
        'Sign in to keep your Labna account ready for future orders.',
      action: 'Sign in',
    },
    register: {
      title: 'Create account',
      subtitle:
        'Create a Labna account so your details are ready later.',
      action: 'Create account',
    },
    error: {
      configuration:
        'The connection configuration is invalid.',
      duplicateAccount:
        'An account with this email already exists.',
      expiredSession:
        'Your session expired. Please sign in again.',
      invalidCredentials:
        'Email or password is incorrect.',
      invalidCurrentPassword:
        'Current password is incorrect.',
      network:
        'Could not reach the server. Try again.',
      passwordReuse:
        'New password must be different from the current password.',
      server:
        'The service is unavailable right now.',
      unauthorized:
        'Please sign in to continue.',
      validation:
        'Check the entered details and try again.',
    },
    validation: {
      nameTooShort:
        'Name must contain at least two characters',
      invalidPhone:
        'Enter the phone number in international format',
      invalidEmail:
        'Enter a valid email address',
      passwordTooShort:
        'Password must contain at least 8 characters',
      passwordMismatch:
        'Passwords do not match',
    },
  },
};
