# דוח מיפוי ואימות מסד הנתונים - שלב 1

## סיכום כללי
בדקתי את כל הקוד והמיפתי את השימוש בטבלאות, RPC ואובייקטים אחרים של Supabase. הנה הממצאים:

## 📊 מיפוי טבלאות

### טבלאות עיקריות ושימושן:

#### 1. **profiles** - טבלת משתמשים
**שימושים בקוד:**
- `AdminDashboard.tsx` - ספירת קבלנים ודיירים
- `useProfileFetcher.tsx` - טעינת פרופיל משתמש מחובר
- `useContractorTenants.tsx` - טעינת פרטי דיירים לקבלן
- `useRegistrationValidation.tsx` - בדיקת קיום משתמש בהרשמה
- `useContractorBranding.ts` - ניהול ברנדינג חברה (לוגו, פאביקון)
- עוד 15+ מקומות נוספים

**בעיות אבטחה:**
- ✅ RLS מוגדר נכון עם מדיניות מפורטת
- ⚠️ יש מדיניות רחבה מדי בעצם ש"contractors can view basic info of their project tenants"

#### 2. **projects** - טבלת פרויקטים
**שימושים בקוד:**
- `ContractorProjectsPage.tsx` - עמוד ניהול פרויקטים
- `useContractorProjects.tsx` - טעינת פרויקטי קבלן
- `EnhancedCreateProjectDialog.tsx` - יצירת פרויקט חדש
- `useDeleteProject.tsx` - מחיקת פרויקט

**בעיות אבטחה:**
- 🚨 **בעיה חמורה**: מדיניות "Users can view projects for code validation" מאפשרת קריאה פומבית לכל הטבלה!
- ⚠️ משתמשים רק ב-direct SELECT במקום RPC

#### 3. **project_tenants** - קישור דיירים לפרויקטים
**שימושים בקוד:**
- `useContractorTenants.tsx` - טעינת דיירי קבלן
- `useRegistrationVerification.tsx` - וידוא הצטרפות דייר לפרויקט
- `useDeleteTenant.tsx` - מחיקת דייר

**בעיות אבטחה:**
- 🚨 **בעיה חמורה**: מדיניות "allow_all_select" מאפשרת קריאה פומבית מוחלטת!

#### 4. **project_codes** - קודי גישה לפרויקטים
**שימושים בקוד:**
- `useProjectCodeValidation.tsx` - וידוא קוד פרויקט בהרשמה
- `useSignupHandler.tsx` - וידוא קוד בתהליך הרשמה
- `EnhancedCreateProjectDialog.tsx` - יצירת קוד חדש

**בעיות אבטחה:**
- 🚨 **בעיה חמורה**: מדיניות "Users can view project codes for validation" מאפשרת קריאה פומבית!
- ⚠️ משתמשים ב-RPC ישן `validate_project_code` במקום `validate_project_code_secure`

#### 5. **service_requests** - פניות שירות
**שימושים בקוד:**
- `ContractorServiceRequestsPage.tsx` - ניהול פניות לקבלן
- `TenantServiceRequestsPage.tsx` - צפייה בפניות לדייר
- `CreateServiceRequestDialog.tsx` - יצירת פנייה חדשה
- `useServiceRequests.ts` - טעינת פניות

**אבטחה:**
- ✅ RLS מוגדר נכון עם הגבלות לפי משתמש

#### 6. **service_request_responses** - תגובות לפניות
**שימושים בקוד:**
- `useAddResponse.ts` - הוספת תגובה
- `ServiceRequestResponses.tsx` - הצגת תגובות

**אבטחה:**
- ✅ RLS מוגדר נכון

#### 7. **announcements** - הודעות
**שימושים בקוד:**
- `ContractorMessagesPage.tsx` - ניהול הודעות קבלן
- `TenantAnnouncementsPage.tsx` - צפייה בהודעות דייר
- `useCreateAnnouncement.ts` - יצירת הודעה

**אבטחה:**
- ✅ RLS מוגדר נכון

#### 8. **notifications** - התראות
**שימושים בקוד:**
- `NotificationBell.tsx` - הצגת התראות
- `useNotifications.tsx` - ניהול התראות

**אבטחה:**
- ✅ RLS מוגדר נכון

#### 9. **chats** + **chat_messages** - צ'אטים
**שימושים בקוד:**
- `TenantChatInterface.tsx` - ממשק צ'אט
- `useTenantChat.ts` - ניהול צ'אטים

**אבטחה:**
- ✅ RLS מוגדר נכון

#### 10. **tenant_documents** + **tenant_folders** - מסמכי דיירים
**שימושים בקוד:**
- `TenantDocumentsPage.tsx` - ניהול מסמכים
- `useTenantDocuments.ts` - ניהול מסמכים ותיקיות

**אבטחה:**
- ✅ RLS מוגדר נכון

## 🔧 מיפוי RPC Functions

### RPC בשימוש פעיל:
1. **validate_project_code** - וידוא קוד פרויקט (ישן - צריך להתחליף)
2. **validate_project_code_secure** - וידוא קוד פרויקט מאובטח (חדש)
3. **get_contractor_dashboard_stats** - סטטיסטיקות דשבורד קבלן
4. **get_tenant_profiles_for_contractor** - פרטי דיירים לקבלן
5. **delete_project_cascade** - מחיקת פרויקט עם כל הנתונים
6. **delete_tenant_cascade** - מחיקת דייר עם כל הנתונים
7. **process_csv_import** - עיבוד העלאת CSV
8. **update_tenant_apartment_number** - עדכון מספר דירה
9. **ensure_default_tenant_folders** - יצירת תיקיות ברירת מחדל
10. **log_activity** - רישום פעילות

### סטטיסטיקות RPC (useStatisticsData.tsx):
- get_active_projects_count
- get_active_tenants_count  
- get_monthly_announcements_count
- get_monthly_service_requests_count
- get_service_requests_completion_percentage

## 📦 מיפוי Storage Buckets

### Buckets זוהו בקוד:
1. **company-logos** - לוגו חברה (ציבורי)
2. **service-request-images** - תמונות פניות (ציבורי)
3. **announcement-files** - קבצי הודעות (פרטי)
4. **tenant-documents** - מסמכי דיירים (פרטי)
5. **chat-files** - קבצי צ'אט (ציבורי)
6. **lovable-uploads** - העלאות כלליות (ציבורי)

## 🔍 ממצאים חשובים

### 🚨 בעיות אבטחה קריטיות:
1. **projects**: מדיניות קריאה פומבית מיותרת
2. **project_tenants**: מדיניות "allow_all_select" מסוכנת
3. **project_codes**: קריאה פומבית למטרות וידוא - צריך RPC

### ⚠️ בעיות בינוניות:
1. שימוש ב-RPC ישן validate_project_code במקום המאובטח
2. טריגרים קיימים לא מחוברים לטבלאות
3. חסרים אינדקסים לביצועים

### ✅ מה עובד טוב:
1. רוב ה-RLS מוגדר נכון
2. פונקציות מחיקה cascade מיושמות
3. מערכת התראות פעילה
4. ניהול קבצים מאובטח

## 📋 הצעות לשלב הבא

### עדיפויות גבוהות:
1. **הקשחת RLS** - סגירת הגישה הפומבית
2. **מעבר ל-RPC מאובטח** - החלפת validate_project_code
3. **חיבור טריגרים** - הפעלת הלוגים/התראות

### עדיפויות בינוניות:
4. **אינדקסים** - שיפור ביצועים
5. **Realtime** - עדכונים חיים
6. **ניקוי RPC** - הסרת פונקציות מיותרות

---

**המלצה**: להתחיל בשלב 2 - הקשחה בטוחה של ולידציית קוד פרויקט, כיוון שזה שינוי קטן ובטוח שיפתור חלק מבעיות האבטחה.