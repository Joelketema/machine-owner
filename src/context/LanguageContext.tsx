import React, { createContext, useContext, useState, useEffect } from "react";

export type AppLanguage = "en" | "am";

const translations = {
  en: {
    brand: {
      role: "Machine Owner",
      name: "Fetan Machine",
      clientApp: "Client App",
      active: "Active",
      signOut: "Sign out",
    },
    nav: {
      dashboard: "Dashboard",
      machines: "Machines",
      contracts: "Contracts",
      quotations: "Quotations",
      quotesShort: "Quotes",
      settings: "Account & Settings",
      settingsShort: "Settings",
      searchPlaceholder: "Search machines, contracts, models...",
    },
    status: {
      AVAILABLE: "Available",
      RENTED: "Rented",
      MAINTENANCE: "Maintenance",
      UNAVAILABLE: "Unavailable",
      APPROVED: "Verified",
      VERIFIED: "Verified",
      PENDING: "Pending",
      REJECTED: "Rejected",
      unknown: "Unknown",
      verifiedOwner: "Verified Owner",
      pendingVerification: "Pending Verification",
      verifiedUnit: "Verified Unit",
      verificationPending: "Verification Pending",
    },
    common: {
      refresh: "Refresh",
      reload: "Reload",
      cancel: "Cancel",
      save: "Save",
      edit: "Edit",
      delete: "Delete",
      close: "Close",
      clearSearch: "Clear Search",
      loading: "Loading...",
      noImage: "No Image",
      noImageAvailable: "No Image Available",
      location: "Location",
      none: "None",
      locked: "Locked",
    },
    dashboard: {
      loading: "Loading your dashboard...",
      welcome: "Welcome",
      subtitleFallback: "Manage your registered machinery fleet and equipment status.",
      accountSettings: "Account Settings",
      registerMachine: "Register Machine",
      registeredMachines: "Registered Machines",
      available: "Available",
      currentlyRented: "Currently Rented",
      pendingApproval: "Pending Approval",
      fleetTitle: "Your Machinery Fleet",
      fleetEmptySub: "No machinery units registered yet.",
      fleetShowing: "Showing {shown} of {total} registered {unit}",
      machineSingular: "machine",
      machinePlural: "machines",
      viewAllMachines: "View All Machines",
      loadingMachines: "Loading your machines...",
      emptyTitle: "No machines registered yet",
      emptyDesc:
        "Register your first heavy equipment unit to list it on the marketplace and manage its availability.",
      viewDetails: "View Machine Details",
    },
    machines: {
      title: "My Machines",
      description:
        "Manage equipment units registered to your fleet, view specifications, and track live operating status.",
      unitsListed: "{count} Units Listed",
      addMachine: "Register Machine",
      searchPlaceholder: "Search license plate, model, year, condition...",
      allStatuses: "All Operating Statuses",
      showingCount: "Showing {shown} of {total}",
      loading: "Loading your machinery fleet...",
      emptyTitle: "No machines found",
      emptyFilteredDesc:
        "No machines match your active filters. Try clearing your search parameters.",
      emptyInitialDesc:
        "You have not registered any machinery units yet. Click 'Register Machine' above to get started.",
      registerFirst: "Register First Machine",
      viewDetail: "View Detail",
      photoBadge: "Photo",
      deleteTitle: "Delete Machine",
      deleteDesc:
        'Are you sure you want to permanently delete machine "{license}" from your fleet? This action cannot be undone.',
      deleteConfirm: "Delete Machine",
    },
    createMachine: {
      title: "Register Machine",
      subtitle: "Register a new equipment unit under your ownership",
      licenseLabel: "License Plate / Serial Number",
      licensePlaceholder: "e.g. 3-AA-99881 or Serial No.",
      manufacturerLabel: "Manufacturer",
      manufacturerPlaceholder: "Select manufacturer...",
      classificationLabel: "Machine Category / Classification",
      classificationPlaceholder: "Select category...",
      selectManufacturerFirst: "Select manufacturer first...",
      modelLabel: "Machinery Model",
      modelPlaceholder: "Select certified model...",
      selectClassificationFirst: "Select category first...",
      statusLabel: "Operating Status",
      yearLabel: "Year Manufactured",
      locationLabel: "Depot / Yard Location ID",
      notesLabel: "Notes & Condition",
      notesPlaceholder: "Machine condition, attachments included, yard address...",
      registering: "Registering...",
      submit: "Register Machine",
      successToast: "Machine added to your fleet successfully!",
      errorToast: "Failed to register machine unit.",
    },
    machineDetail: {
      backToFleet: "Back to Machine Fleet",
      machineUnit: "Machine Unit",
      notFoundTitle: "Machine Not Found",
      notFoundDesc:
        "We could not load this machine unit. It may have been removed or you do not have permission to access it.",
      returnToList: "Return to Machines List",
      statusLabel: "Status:",
      deleteUnit: "Delete Unit",
      operatingStatus: "Operating Status",
      platformStatus: "Platform Status",
      manufacturedYear: "Manufactured Year",
      notSpecified: "Not specified",
      assignedLocation: "Assigned Location",
      defaultYard: "Default Yard",
      zone: "Zone",
      equipmentModel: "Equipment Model",
      unitPhoto: "Unit Photo",
      modelStockImage: "Model Stock Image",
      uploading: "Uploading...",
      replacePhoto: "Replace Photo",
      uploadPhoto: "Upload Machine Photo",
      category: "Category",
      subClassification: "Sub-Classification",
      isoDesignation: "ISO Designation",
      application: "Application:",
      techSpecs: "Technical Specifications",
      fuelType: "Fuel Type",
      horsepower: "Horsepower",
      maxSpeed: "Max Speed",
      fuelPerHour: "Fuel / Hour",
      weight: "Weight",
      dimensions: "Dimensions (L×W×H)",
      propertiesTitle: "Machine Properties & Identification",
      propertiesDesc:
        "Directly editable fields synced in real-time with the central fleet registry.",
      propLicense: "License Plate",
      propStatus: "Operating Status",
      propYear: "Year Manufactured",
      propLocation: "Location Zone ID",
      propDescription: "Description / Notes",
      propType: "Equipment Type",
      ownerProfile: "Registered Ownership Profile",
      accountUsername: "Account Username",
      contactPhone: "Contact Phone",
      operatingRegion: "Operating Region",
      ownerStatus: "Owner Status",
      deploymentNotes: "Machine Deployment Notes",
      noNotes: "No additional deployment notes provided for this machine.",
    },
    contracts: {
      titleAll: "Machinery Rental Contracts",
      descAll:
        "Review and manage your machinery rental contracts, deployment schedules, and settlement status.",
      titlePending: "Pending Rental Contracts",
      descPending: "New equipment rental agreements awaiting confirmation.",
      titleActive: "Active Machinery Contracts",
      descActive: "Live operational machinery contracts currently deployed on site.",
      titleCompleted: "Completed Rental Contracts",
      descCompleted: "Successfully concluded rentals and settled contracts.",
      titleCancelled: "Cancelled Contracts",
      descCancelled: "Terminated or cancelled rental contract records.",
      totalBadge: "{count} Contracts",
      syncBtn: "Refresh Contracts",
      searchPlaceholder: "Search contract ID, renter, machine...",
      showingCount: "Showing {shown} of {total} contracts",
      loading: "Loading rental contracts...",
      emptyTitle: "No rental contracts found",
      emptyDesc:
        "You have no active or historical rental contracts matching this filter.",
      colId: "Contract ID",
      colMachine: "Equipment Description",
      colRenter: "Renter",
      colWindow: "Deployment Window",
      colValue: "Total Value",
      colState: "Contract State",
      colActions: "Actions",
      rentalDays: "{days} Rental Days",
      authorize: "Authorize",
      markCompleted: "Mark Completed",
    },
    quotations: {
      title: "Quotations & Inquiries",
      description:
        "Review rental rate quotes, client pricing inquiries, and bid proposals for your machinery fleet.",
      badge: "{count} Active Quotes",
      emptyTitle: "No active quotations",
      emptyDesc:
        "You have no outstanding quotation requests. When clients request machinery pricing, quotes will appear here.",
    },
    settings: {
      title: "Owner Account & Settings",
      description:
        "Manage your enterprise profile, operational properties, security credentials, and portal preferences.",
      reloadProfile: "Reload Profile",
      usernameLabel: "Username",
      mobileLabel: "Mobile",
      notRegistered: "Not registered",
      changePassword: "Change Password",
      tinLabel: "TIN Identification",
      notProvided: "Not Provided",
      commercialEntity: "Commercial Entity",
      operationalRegion: "Operational Region",
      attributesTitle: "Account Attributes & Operational Fields",
      attributesDesc: "Live properties registered with the Fetan Machine network",
      propertiesCount: "{count} Properties",
      colField: "Field",
      colValue: "Value",
      colAction: "Action",
      themeTitle: "Theme & Appearance",
      themeDesc: "Customize portal appearance and color contrast",
      themeLight: "Light Theme",
      themeLightDesc: "Clean daytime contrast",
      themeDark: "Dark Theme",
      themeDarkDesc: "Deep dark mode",
      themeSystem: "System Default",
      themeSystemDesc: "Match device OS",
      passwordModalTitle: "Update Password",
      passwordModalDesc:
        "Enter your new security password below. Password must contain at least 6 characters.",
      newPasswordLabel: "New Password",
      newPasswordPlaceholder: "At least 6 characters",
      updatingPassword: "Updating...",
      savePassword: "Save Password",
    },
  },
  am: {
    brand: {
      role: "የማሽን ባለቤት",
      name: "ፈጣን ማሽን",
      clientApp: "የደንበኛ መተግበሪያ",
      active: "ንቁ",
      signOut: "ውጣ",
    },
    nav: {
      dashboard: "ዳሽቦርድ",
      machines: "ማሽኖች",
      contracts: "ውሎች",
      quotations: "የዋጋ ማቅረቢያዎች",
      quotesShort: "ዋጋዎች",
      settings: "መለያ እና ቅንብሮች",
      settingsShort: "ቅንብሮች",
      searchPlaceholder: "ማሽኖችን፣ ውሎችን፣ ሞዴሎችን ይፈልጉ...",
    },
    status: {
      AVAILABLE: "ዝግጁ / ክፍት",
      RENTED: "የተከራየ",
      MAINTENANCE: "በጥገና ላይ",
      UNAVAILABLE: "ዝግጁ ያልሆነ",
      APPROVED: "የተረጋገጠ",
      VERIFIED: "የተረጋገጠ",
      PENDING: "በመጠባበቅ ላይ",
      REJECTED: "ውድቅ የተደረገ",
      unknown: "ያልታወቀ",
      verifiedOwner: "የተረጋገጠ ባለቤት",
      pendingVerification: "ማረጋገጫ በመጠባበቅ ላይ",
      verifiedUnit: "የተረጋገጠ ማሽን",
      verificationPending: "ማረጋገጫ በመጠባበቅ ላይ",
    },
    common: {
      refresh: "አድስ",
      reload: "ድጋሚ ጫን",
      cancel: "ሰርዝ",
      save: "አስቀምጥ",
      edit: "አስተካክል",
      delete: "አጥፋ",
      close: "ዝጋ",
      clearSearch: "ፍለጋ አጽዳ",
      loading: "በመጫን ላይ...",
      noImage: "ምስል የለም",
      noImageAvailable: "ምንም ምስል የለም",
      location: "ቦታ",
      none: "የለም",
      locked: "የተቆለፈ",
    },
    dashboard: {
      loading: "ዳሽቦርድዎን በመጫን ላይ...",
      welcome: "እንኳን ደህና መጡ",
      subtitleFallback: "የተመዘገቡ ማሽኖችዎን እና የሥራ ሁኔታቸውን እዚህ ያስተዳድሩ።",
      accountSettings: "የመለያ ቅንብሮች",
      registerMachine: "ማሽን ይመዝግቡ",
      registeredMachines: "የተመዘገቡ ማሽኖች",
      available: "ለሥራ ዝግጁ (ክፍት)",
      currentlyRented: "በኪራይ ላይ ያሉ",
      pendingApproval: "ማረጋገጫ የሚጠብቁ",
      fleetTitle: "የእርስዎ ማሽኖች ዝርዝር",
      fleetEmptySub: "እስካሁን ምንም የተመዘገበ ማሽን የለም።",
      fleetShowing: "ከ {total} የተመዘገቡ ማሽኖች {shown} በማሳየት ላይ",
      machineSingular: "ማሽን",
      machinePlural: "ማሽኖች",
      viewAllMachines: "ሁሉንም ማሽኖች ይመልከቱ",
      loadingMachines: "ማሽኖችዎን በመጫን ላይ...",
      emptyTitle: "እስካሁን የተመዘገበ ማሽን የለም",
      emptyDesc:
        "የመጀመሪያውን የኮንስትራክሽን ማሽን በመመዝገብ ለኪራይ ገበያ ያቅርቡ እና የሥራ ሁኔታውን ያስተዳድሩ።",
      viewDetails: "ዝርዝር ይመልከቱ",
    },
    machines: {
      title: "የእኔ ማሽኖች",
      description:
        "በእርስዎ ስር የተመዘገቡ ማሽኖችን ያስተዳድሩ፣ ዝርዝር መረጃዎችን ይመልከቱ እና የሥራ ሁኔታቸውን ይከታተሉ።",
      unitsListed: "{count} ማሽኖች",
      addMachine: "ማሽን ይመዝግቡ",
      searchPlaceholder: "በሰሌዳ ቁጥር፣ በሞዴል፣ በዓመት ወይም በሁኔታ ይፈልጉ...",
      allStatuses: "ሁሉም የሥራ ሁኔታዎች",
      showingCount: "ከ {total} ውስጥ {shown} በማሳየት ላይ",
      loading: "የማሽኖች ዝርዝር በመጫን ላይ...",
      emptyTitle: "ምንም ማሽን አልተገኘም",
      emptyFilteredDesc:
        "ከመረጡት ማጣሪያ ጋር የሚዛመድ ማሽን አልተገኘም። እባክዎ የፍለጋ ቃሉን ያጽዱ።",
      emptyInitialDesc:
        "እስካሁን ምንም ማሽን አልመዘገቡም። ለመጀመር ከላይ ያለውን 'ማሽን ይመዝግቡ' የሚለውን ይጫኑ።",
      registerFirst: "የመጀመሪያ ማሽን ይመዝግቡ",
      viewDetail: "ዝርዝር ይመልከቱ",
      photoBadge: "ፎቶ",
      deleteTitle: "ማሽን ይሰረዝ",
      deleteDesc:
        'ማሽን "{license}" ከመዝገብዎ ላይ እስከመጨረሻው እንዲሰረዝ ይፈልጋሉ? ይህን እርምጃ መመለስ አይቻልም።',
      deleteConfirm: "ማሽኑን ሰርዝ",
    },
    createMachine: {
      title: "ማሽን ይመዝግቡ",
      subtitle: "አዲስ የኮንስትራክሽን ማሽን በባለቤትነትዎ ስር ይመዝግቡ",
      licenseLabel: "የሰሌዳ ቁጥር / ሴሪያል ቁጥር",
      licensePlaceholder: "ምሳሌ፦ 3-AA-99881 ወይም ሴሪያል ቁጥር",
      manufacturerLabel: "አምራች (Manufacturer)",
      manufacturerPlaceholder: "አምራች ይምረጡ...",
      classificationLabel: "የማሽን ዓይነት / ምድብ",
      classificationPlaceholder: "የማሽን ዓይነት ይምረጡ...",
      selectManufacturerFirst: "መጀመሪያ አምራች ይምረጡ...",
      modelLabel: "የማሽን ሞዴል",
      modelPlaceholder: "ሞዴል ይምረጡ...",
      selectClassificationFirst: "መጀመሪያ የማሽን ዓይነት ይምረጡ...",
      statusLabel: "የሥራ ሁኔታ",
      yearLabel: "የተመረተበት ዓመት",
      locationLabel: "የመጋዘን / የቦታ መለያ ቁጥር",
      notesLabel: "ተጨማሪ መግለጫ እና ሁኔታ",
      notesPlaceholder: "የማሽኑ ይዘት፣ ተጨማሪ አካላት፣ የሚገኝበት አድራሻ...",
      registering: "በመመዝገብ ላይ...",
      submit: "ማሽን ይመዝግቡ",
      successToast: "ማሽኑ በተሳካ ሁኔታ ተመዝግቧል!",
      errorToast: "ማሽኑን መመዝገብ አልተቻለም።",
    },
    machineDetail: {
      backToFleet: "ወደ ማሽኖች ዝርዝር ይመለሱ",
      machineUnit: "የማሽን መለያ",
      notFoundTitle: "ማሽኑ አልተገኘም",
      notFoundDesc:
        "ይህን ማሽን መጫን አልተቻለም። ተሰርዞ ሊሆን ወይም የመመልከት ፈቃድ ላይኖርዎት ይችላል።",
      returnToList: "ወደ ማሽኖች ዝርዝር ይመለሱ",
      statusLabel: "ሁኔታ፦",
      deleteUnit: "ማሽኑን ሰርዝ",
      operatingStatus: "የሥራ ሁኔታ",
      platformStatus: "የምዝገባ ማረጋገጫ",
      manufacturedYear: "የተመረተበት ዓመት",
      notSpecified: "አልተጠቀሰም",
      assignedLocation: "የተመደበበት ቦታ",
      defaultYard: "ዋና መጋዘን",
      zone: "ዞን",
      equipmentModel: "የማሽን ሞዴል",
      unitPhoto: "የማሽኑ ፎቶ",
      modelStockImage: "የሞዴል ምስል",
      uploading: "በመጫን ላይ...",
      replacePhoto: "ፎቶ ይቀይሩ",
      uploadPhoto: "የማሽን ፎቶ ይጫኑ",
      category: "የማሽን ምድብ",
      subClassification: "ንዑስ ምድብ",
      isoDesignation: "የ ISO መለያ",
      application: "አገልግሎት፦",
      techSpecs: "ቴክኒካዊ ዝርዝሮች",
      fuelType: "የነዳጅ ዓይነት",
      horsepower: "የፈረስ ጉልበት",
      maxSpeed: "ከፍተኛ ፍጥነት",
      fuelPerHour: "ነዳጅ በሰዓት",
      weight: "ክብደት",
      dimensions: "ልኬት (ር×ወ×ቁ)",
      propertiesTitle: "የማሽን መረጃዎች እና መለያዎች",
      propertiesDesc: "በቀጥታ ሊስተካከሉ የሚችሉ የማሽን መረጃዎች።",
      propLicense: "የሰሌዳ ቁጥር",
      propStatus: "የሥራ ሁኔታ",
      propYear: "የተመረተበት ዓመት",
      propLocation: "የቦታ መለያ ቁጥር",
      propDescription: "መግለጫ / ማስታወሻ",
      propType: "የማሽን ዓይነት",
      ownerProfile: "የባለቤትነት መረጃ",
      accountUsername: "የተጠቃሚ ስም",
      contactPhone: "ስልክ ቁጥር",
      operatingRegion: "የሥራ ክልል",
      ownerStatus: "የባለቤት ሁኔታ",
      deploymentNotes: "የማሽን ማስታወሻዎች",
      noNotes: "ለዚህ ማሽን የተሰጠ ተጨማሪ መግለጫ የለም።",
    },
    contracts: {
      titleAll: "የማሽን ኪራይ ውሎች",
      descAll: "የማሽን ኪራይ ውሎችን፣ የሥራ ጊዜ ሰሌዳዎችን እና የክፍያ ሁኔታዎችን ይቆጣጠሩ።",
      titlePending: "ማረጋገጫ የሚጠብቁ ውሎች",
      descPending: "ማረጋገጫ የሚጠብቁ አዳዲስ የማሽን ኪራይ ጥያቄዎች።",
      titleActive: "በሥራ ላይ ያሉ ውሎች",
      descActive: "በአሁኑ ሰዓት በሥራ ቦታ ላይ የሚገኙ ንቁ የማሽን ኪራይ ውሎች።",
      titleCompleted: "የተጠናቀቁ የኪራይ ውሎች",
      descCompleted: "በተሳካ ሁኔታ የተጠናቀቁ እና ክፍያቸው የተፈጸመ ውሎች።",
      titleCancelled: "የተሰረዙ ውሎች",
      descCancelled: "የተቋረጡ ወይም የተሰረዙ የኪራይ ውል መዝገቦች።",
      totalBadge: "{count} ውሎች",
      syncBtn: "ውሎችን አድስ",
      searchPlaceholder: "በውል ቁጥር፣ በተከራይ፣ በማሽን ይፈልጉ...",
      showingCount: "ከ {total} ውሎች {shown} በማሳየት ላይ",
      loading: "የኪራይ ውሎችን በመጫን ላይ...",
      emptyTitle: "ምንም የኪራይ ውል አልተገኘም",
      emptyDesc: "በአሁኑ ጊዜ ከዚህ ማጣሪያ ጋር የሚዛመድ ምንም የኪራይ ውል የለም።",
      colId: "የውል ቁጥር",
      colMachine: "የማሽን ዝርዝር",
      colRenter: "ተከራይ",
      colWindow: "የኪራይ ጊዜ",
      colValue: "ጠቅላላ ዋጋ",
      colState: "የውል ሁኔታ",
      colActions: "እርምጃዎች",
      rentalDays: "{days} የኪራይ ቀናት",
      authorize: "አጽድቅ",
      markCompleted: "እንደተጠናቀቀ ምልክት አድርግ",
    },
    quotations: {
      title: "የዋጋ ማቅረቢያዎች እና ጥያቄዎች",
      description:
        "ለማሽኖችዎ የቀረቡ የዋጋ ጥያቄዎችን እና የኪራይ ዋጋ ማቅረቢያዎችን እዚህ ይመልከቱ።",
      badge: "{count} የዋጋ ማቅረቢያዎች",
      emptyTitle: "ምንም ንቁ የዋጋ ማቅረቢያ የለም",
      emptyDesc:
        "በአሁኑ ጊዜ ምንም የዋጋ ማቅረቢያ ጥያቄ የለም። ደንበኞች ለማሽኖችዎ የዋጋ ጥያቄ ሲያቀርቡ እዚህ ይታያሉ።",
    },
    settings: {
      title: "የባለቤት መለያ እና ቅንብሮች",
      description:
        "የድርጅትዎን መገለጫ፣ የሥራ መረጃዎች፣ የይለፍ ቃል እና የገጽታ ምርጫዎችን ያስተዳድሩ።",
      reloadProfile: "መገለጫ አድስ",
      usernameLabel: "የተጠቃሚ ስም",
      mobileLabel: "ስልክ",
      notRegistered: "አልተመዘገበም",
      changePassword: "የይለፍ ቃል ቀይር",
      tinLabel: "የግብር ከፋይ መለያ (TIN)",
      notProvided: "አልተሞላም",
      commercialEntity: "የንግድ ዓይነት",
      operationalRegion: "የሥራ ክልል",
      attributesTitle: "የመለያ ዝርዝር መረጃዎች",
      attributesDesc: "በፈጣን ማሽን መድረክ ላይ የተመዘገቡ የመለያ መረጃዎች",
      propertiesCount: "{count} መረጃዎች",
      colField: "መስክ",
      colValue: "ዋጋ / መረጃ",
      colAction: "እርምጃ",
      themeTitle: "ገጽታ እና እይታ",
      themeDesc: "የመተግበሪያውን ቀለም እና የብርሃን ሁኔታ ይምረጡ",
      themeLight: "ብሩህ ገጽታ (Light)",
      themeLightDesc: "ለቀን ብርሃን ተስማሚ",
      themeDark: "ጨለማ ገጽታ (Dark)",
      themeDarkDesc: "ለዓይን ምቹ የሆነ ጨለማ ገጽታ",
      themeSystem: "የሲስተም ነባሪ",
      themeSystemDesc: "ከመሣሪያዎ ቅንብር ጋር የሚዛመድ",
      passwordModalTitle: "የይለፍ ቃል ይቀይሩ",
      passwordModalDesc:
        "አዲሱን የይለፍ ቃል ከታች ያስገቡ። የይለፍ ቃሉ ቢያንስ 6 ፊደላት ወይም ቁጥሮች መያዝ አለበት።",
      newPasswordLabel: "አዲስ የይለፍ ቃል",
      newPasswordPlaceholder: "ቢያንስ 6 ፊደላት/ቁጥሮች",
      updatingPassword: "በመቀየር ላይ...",
      savePassword: "የይለፍ ቃል አስቀምጥ",
    },
  },
};

export type TranslationsType = typeof translations.en;

interface LanguageContextType {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: TranslationsType;
  translateStatus: (status?: string | null) => string;
}

const STORAGE_KEY = "appLang";

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "am" ? "am" : "en";
  });

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = translations[lang];

  const translateStatus = (status?: string | null): string => {
    const s = (status || "").toUpperCase().trim();
    if (!s) return t.status.unknown;
    if (s in t.status) {
      return (t.status as Record<string, string>)[s];
    }
    return status || t.status.unknown;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, translateStatus }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

