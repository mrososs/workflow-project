# بدء المحرر فارغاً بدون تصميم افتراضي

## المشكلة

كان المحرر يبدأ بتصميم افتراضي `SimpleWF` بدلاً من أن يكون فارغاً.

## الحل المطبق

### 1. إضافة `autoLoad: false` في `designerConfig`

```typescript
designerConfig = {
  apiurl: "https://demo.workflowengine.io/Designer/API",
  renderTo: "wf-designer",
  uploadFormId: "wf-uploadFormId",
  uploadFileId: "wf-uploadFileId",
  widthDiff: 0,
  heightDiff: 0,
  name: "wfe",
  language: "en",
  customLocalization: [el],
  // منع التحميل التلقائي للتصميم
  autoLoad: false,
};
```

### 2. تغيير `schemeCode` إلى قيمة جديدة

```typescript
schemeCode = "NewDesign_" + Date.now();
```

### 3. إضافة `ViewChild` للوصول للمحرر

```typescript
@ViewChild('workflowDesigner') workflowDesigner: any;
```

### 4. تنفيذ `AfterViewInit` لتهيئة التصميم الفارغ

```typescript
ngAfterViewInit() {
  // انتظار قليلاً لتحميل المحرر ثم تهيئة تصميم فارغ
  setTimeout(() => {
    this.initializeEmptyDesign();
  }, 2000);
}
```

### 5. دالة تهيئة التصميم الفارغ

```typescript
private initializeEmptyDesign() {
  try {
    const designer = this.getDesigner();
    if (designer) {
      const emptyScheme = {
        activities: [],
        transitions: [],
        properties: {
          name: 'تصميم جديد',
          description: 'تصميم workflow جديد',
        },
      };
      designer.importScheme(emptyScheme);
      console.log('تم تهيئة التصميم الفارغ بنجاح');
    } else {
      console.warn('المحرر غير متاح بعد، سيتم المحاولة مرة أخرى...');
      // محاولة مرة أخرى بعد فترة
      setTimeout(() => {
        this.initializeEmptyDesign();
      }, 1000);
    }
  } catch (error) {
    console.error('خطأ في تهيئة التصميم الفارغ:', error);
  }
}
```

### 6. دالة الحصول على المحرر

```typescript
private getDesigner() {
  return this.workflowDesigner?.designer ||
         this.workflowDesigner?.getDesigner?.() ||
         this.workflowDesigner?.instance ||
         (window as any).wfe;
}
```

### 7. إضافة template reference في HTML

```html
<workflow-designer #workflowDesigner [schemeCode]="schemeCode" [processId]="processId" [designerConfig]="designerConfig"></workflow-designer>
```

## كيفية عمل الحل

### 1. عند بدء التطبيق

- `autoLoad: false` يمنع تحميل التصميم الافتراضي
- `schemeCode` يحصل على قيمة جديدة فريدة
- `ngAfterViewInit` ينتظر تحميل المحرر

### 2. تهيئة التصميم الفارغ

- بعد 2 ثانية، يتم استدعاء `initializeEmptyDesign()`
- يتم إنشاء `emptyScheme` بدون أنشطة أو انتقالات
- يتم استيراد التصميم الفارغ إلى المحرر

### 3. التعامل مع الأخطاء

- إذا لم يكن المحرر متاحاً، يتم المحاولة مرة أخرى بعد ثانية
- يتم تسجيل الأخطاء في console للتصحيح

## الفوائد

✅ **بداية نظيفة** - لا يوجد تصميم افتراضي  
✅ **تحكم كامل** - المستخدم يبدأ من الصفر  
✅ **أسماء فريدة** - كل تصميم له اسم فريد  
✅ **معالجة الأخطاء** - محاولات متعددة للتهيئة  
✅ **تسجيل مفصل** - رسائل واضحة في console

## النتيجة

الآن عندما تبدأ التطبيق:

- المحرر سيظهر فارغاً بدون أي تصميم
- يمكن للمستخدم البدء في إنشاء تصميمه من الصفر
- كل تصميم جديد سيكون له اسم فريد
- لن تظهر أي أنشطة أو انتقالات افتراضية
