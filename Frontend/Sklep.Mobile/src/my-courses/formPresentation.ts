import { Ionicons } from '@expo/vector-icons';

type IoniconName = keyof typeof Ionicons.glyphMap;

function normalizeFormName(formName: string) {
  return formName
    .trim()
    .toLowerCase()
    .replace(/ą/g, 'a')
    .replace(/ć/g, 'c')
    .replace(/ę/g, 'e')
    .replace(/ł/g, 'l')
    .replace(/ń/g, 'n')
    .replace(/ó/g, 'o')
    .replace(/ś/g, 's')
    .replace(/ź/g, 'z')
    .replace(/ż/g, 'z');
}

export function getDeliveryFormIcon(formName: string | null | undefined): IoniconName {
  const name = normalizeFormName(formName ?? '');

  if (name.includes('wyk')) {
    return 'school-outline';
  }
  if (name.includes('lab')) {
    return 'flask-outline';
  }
  if (name.includes('projekt')) {
    return 'construct-outline';
  }
  if (name.includes('warsztat')) {
    return 'build-outline';
  }
  if (name.includes('semin')) {
    return 'people-outline';
  }
  if (name.includes('konwers') || name.includes('lektor')) {
    return 'chatbubbles-outline';
  }
  if (name.includes('repetyt')) {
    return 'library-outline';
  }
  if (name.includes('praktyk')) {
    return 'briefcase-outline';
  }
  if (name.includes('cwic')) {
    return 'pencil-outline';
  }

  return 'easel-outline';
}

export function getPrimaryLecturerName(
  lecturers?: { lecturerFullName?: string | null; LecturerFullName?: string | null }[] | null,
) {
  const names = (lecturers ?? [])
    .map((item) => (item.lecturerFullName ?? item.LecturerFullName)?.trim())
    .filter((name): name is string => Boolean(name));

  if (names.length === 0) {
    return null;
  }

  return names.join(', ');
}
