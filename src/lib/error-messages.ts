/**
 * Hata mesajlarını kullanıcı dostu formata çevirir
 * Teknik hata kodlarını anlaşılır Türkçe mesajlara dönüştürür
 */
interface ErrorWithMessage {
  message?: string;
  code?: string;
}

function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    ("message" in error || "code" in error)
  );
}

export function getFriendlyErrorMessage(
  error: unknown,
  context?: string,
): string {
  // Eğer error string ise direkt kullan
  const errorMessage =
    typeof error === "string"
      ? error
      : isErrorWithMessage(error)
        ? error.message || "Bilinmeyen bir hata oluştu"
        : "Bilinmeyen bir hata oluştu";

  // Teknik hata mesajlarını kontrol et
  const technicalErrors: Record<string, string> = {
    // Database constraint hataları
    "duplicate key value":
      "Bu kayıt zaten mevcut. Lütfen farklı bir değer deneyin.",
    "violates unique constraint":
      "Bu değer zaten kullanımda. Lütfen benzersiz bir değer girin.",
    "violates foreign key constraint":
      "İlişkili kayıt bulunamadı. Lütfen önce bağlı verileri kontrol edin.",
    "violates not-null constraint": "Zorunlu alanları doldurmalısınız.",
    "violates check constraint":
      "Girilen değer kurallara uymuyor. Lütfen kontrol edin.",

    // URL/Image hataları
    "invalid input syntax for type":
      "Geçersiz veri formatı. Lütfen kontrol edin.",
    "is not a valid URL":
      "Geçersiz URL formatı. Lütfen doğru bir bağlantı girin.",
    "Invalid URL": "Geçersiz URL. Lütfen bağlantıyı kontrol edin.",

    // Auth/Yetki hataları
    "JWT expired": "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
    "invalid JWT": "Geçersiz oturum. Lütfen tekrar giriş yapın.",
    "new row for relation":
      "Yeni kayıt eklenirken hata oluştu. Lütfen alanları kontrol edin.",

    // Genel hatalar
    "Network Error": "Bağlantı hatası. İnternet bağlantınızı kontrol edin.",
    "Failed to fetch":
      "Sunucuya bağlanılamadı. Lütfen daha sonra tekrar deneyin.",
    timeout: "İşlem zaman aşımına uğradı. Lütfen tekrar deneyin.",
    "canceling statement due to statement timeout":
      "İşlem çok uzun sürdü. Lütfen tekrar deneyin.",
  };

  // Her bir teknik hatayı kontrol et
  for (const [technical, friendly] of Object.entries(technicalErrors)) {
    if (errorMessage.toLowerCase().includes(technical.toLowerCase())) {
      return friendly;
    }
  }

  // Context'e göre özel mesajlar
  const contextMessages: Record<string, Record<string, string>> = {
    save: {
      default:
        "Kaydetme işlemi başarısız oldu. Lütfen alanları kontrol edip tekrar deneyin.",
      network: "Kaydedilemedi. İnternet bağlantınızı kontrol edin.",
    },
    delete: {
      default:
        "Silme işlemi başarısız oldu. Bu kayıt başka yerde kullanılıyor olabilir.",
      network: "Silinemedi. İnternet bağlantınızı kontrol edin.",
    },
    load: {
      default:
        "Veriler yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin.",
      network: "Veriler yüklenemedi. İnternet bağlantınızı kontrol edin.",
    },
    update: {
      default: "Güncelleme işlemi başarısız oldu. Lütfen tekrar deneyin.",
      network: "Güncellenemedi. İnternet bağlantınızı kontrol edin.",
    },
  };

  // Context varsa ve network hatasıysa
  if (context && contextMessages[context]) {
    if (
      errorMessage.toLowerCase().includes("network") ||
      errorMessage.toLowerCase().includes("fetch") ||
      errorMessage.toLowerCase().includes("timeout")
    ) {
      return contextMessages[context]["network"];
    }
    return contextMessages[context]["default"];
  }

  // Supabase özel hataları
  const errorWithCode = error as { code?: string };
  if (errorWithCode?.code) {
    const supabaseErrors: Record<string, string> = {
      "23505": "Bu kayıt zaten mevcut. Lütfen farklı bir değer deneyin.",
      "23503": "İlişkili kayıt bulunamadı. Bağlı verileri kontrol edin.",
      "23502": "Zorunlu alanları doldurmalısınız.",
      "23514": "Girilen değer kurallara uymuyor. Lütfen kontrol edin.",
      "42P01": "Tablo bulunamadı. Lütfen yöneticiye başvurun.",
      "42501": "Bu işlem için yetkiniz yok.",
      PGRST116: "Kayıt bulunamadı.",
    };

    if (supabaseErrors[errorWithCode.code]) {
      return supabaseErrors[errorWithCode.code];
    }
  }

  // Varsayılan mesaj
  return "Bir hata oluştu. Lütfen tekrar deneyin veya sorun devam ederse yöneticiye başvurun.";
}
