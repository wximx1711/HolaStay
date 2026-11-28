export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount).replace('₫', 'đ');
}

export function formatShortPrice(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return millions % 1 === 0 ? `${millions} tr` : `${millions.toFixed(1)} tr`;
  }
  return formatCurrency(amount);
}

export function formatDate(dateString: string): string {
  try {
    const [year, month, day] = dateString.split('-');
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
    const d = new Date(dateString);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  } catch {
    return dateString;
  }
}

export function getStatusText(status: string): { label: string; color: string; bg: string } {
  switch (status) {
    case 'available':
      return { label: 'Còn phòng', color: 'text-olive', bg: 'bg-olive/10 border-olive/30' };
    case 'occupied':
      return { label: 'Hết phòng', color: 'text-[#6A5A4D]', bg: 'bg-[#F5E6D0] border-[#ECCB9D]' };
    case 'needs_verification':
      return { label: 'Cần xác minh lại', color: 'text-warm-orange', bg: 'bg-warm-orange/15 border-warm-orange/30' };
    default:
      return { label: status, color: 'text-[#6A5A4D]', bg: 'bg-[#F5E6D0] border-[#ECCB9D]' };
  }
}

export function getRoomTypeLabel(type: string): string {
  switch (type) {
    case 'studio': return 'Studio hiện đại';
    case 'khep_kin': return 'Phòng khép kín';
    case 'gac_xep': return 'Gác xép kiên cố';
    case 'can_ho_mini': return 'Căn hộ mini';
    case 'chung_cu_mini': return 'Chung cư mini';
    default: return type;
  }
}
