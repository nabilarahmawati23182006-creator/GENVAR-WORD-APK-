export interface WorldCountry {
  code: string;
  name: string;
  capital: string;
  region: string;
  flag: string;
}

export function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const WORLD_COUNTRIES_AZ: WorldCountry[] = [
  // A
  { code: 'AF', name: 'Afghanistan', capital: 'Kabul', region: 'Asia', flag: '🇦🇫' },
  { code: 'ZA', name: 'Afrika Selatan', capital: 'Pretoria', region: 'Afrika', flag: '🇿🇦' },
  { code: 'AL', name: 'Albania', capital: 'Tirana', region: 'Eropa', flag: '🇦🇱' },
  { code: 'DZ', name: 'Aljazair', capital: 'Algiers', region: 'Afrika', flag: '🇩🇿' },
  { code: 'US', name: 'Amerika Serikat', capital: 'Washington, D.C.', region: 'Amerika', flag: '🇺🇸' },
  { code: 'AD', name: 'Andorra', capital: 'Andorra la Vella', region: 'Eropa', flag: '🇦🇩' },
  { code: 'AO', name: 'Angola', capital: 'Luanda', region: 'Afrika', flag: '🇦🇴' },
  { code: 'SA', name: 'Arab Saudi', capital: 'Riyadh', region: 'Asia', flag: '🇸🇦' },
  { code: 'AR', name: 'Argentina', capital: 'Buenos Aires', region: 'Amerika', flag: '🇦🇷' },
  { code: 'AM', name: 'Armenia', capital: 'Yerevan', region: 'Asia/Eropa', flag: '🇦🇲' },
  { code: 'AU', name: 'Australia', capital: 'Canberra', region: 'Oseania', flag: '🇦🇺' },
  { code: 'AT', name: 'Austria', capital: 'Wina', region: 'Eropa', flag: '🇦🇹' },
  { code: 'AZ', name: 'Azerbaijan', capital: 'Baku', region: 'Asia/Eropa', flag: '🇦🇿' },
  // B
  { code: 'BS', name: 'Bahama', capital: 'Nassau', region: 'Amerika', flag: '🇧🇸' },
  { code: 'BH', name: 'Bahrain', capital: 'Manama', region: 'Asia', flag: '🇧🇭' },
  { code: 'BD', name: 'Bangladesh', capital: 'Dhaka', region: 'Asia', flag: '🇧🇩' },
  { code: 'BB', name: 'Barbados', capital: 'Bridgetown', region: 'Amerika', flag: '🇧🇧' },
  { code: 'NL', name: 'Belanda', capital: 'Amsterdam', region: 'Eropa', flag: '🇳🇱' },
  { code: 'BY', name: 'Belarus', capital: 'Minsk', region: 'Eropa', flag: '🇧🇾' },
  { code: 'BE', name: 'Belgia', capital: 'Brussel', region: 'Eropa', flag: '🇧🇪' },
  { code: 'BZ', name: 'Belize', capital: 'Belmopan', region: 'Amerika', flag: '🇧🇿' },
  { code: 'BJ', name: 'Benin', capital: 'Porto-Novo', region: 'Afrika', flag: '🇧🇯' },
  { code: 'BT', name: 'Bhutan', capital: 'Thimphu', region: 'Asia', flag: '🇧🇹' },
  { code: 'BO', name: 'Bolivia', capital: 'Sucre', region: 'Amerika', flag: '🇧🇴' },
  { code: 'BA', name: 'Bosnia & Herzegovina', capital: 'Sarajevo', region: 'Eropa', flag: '🇧🇦' },
  { code: 'BW', name: 'Botswana', capital: 'Gaborone', region: 'Afrika', flag: '🇧🇼' },
  { code: 'BR', name: 'Brasil', capital: 'Brasília', region: 'Amerika', flag: '🇧🇷' },
  { code: 'BN', name: 'Brunei Darussalam', capital: 'Bandar Seri Begawan', region: 'Asia', flag: '🇧🇳' },
  { code: 'BG', name: 'Bulgaria', capital: 'Sofia', region: 'Eropa', flag: '🇧🇬' },
  { code: 'BF', name: 'Burkina Faso', capital: 'Ouagadougou', region: 'Afrika', flag: '🇧🇫' },
  { code: 'BI', name: 'Burundi', capital: 'Gitega', region: 'Afrika', flag: '🇧🇮' },
  // C
  { code: 'TD', name: 'Chad', capital: "N'Djamena", region: 'Afrika', flag: '🇹🇩' },
  { code: 'CZ', name: 'Ceko', capital: 'Praha', region: 'Eropa', flag: '🇨🇿' },
  { code: 'CL', name: 'Chili', capital: 'Santiago', region: 'Amerika', flag: '🇨🇱' },
  { code: 'CN', name: 'China (Tiongkok)', capital: 'Beijing', region: 'Asia', flag: '🇨🇳' },
  // D
  { code: 'DK', name: 'Denmark', capital: 'Kopenhagen', region: 'Eropa', flag: '🇩🇰' },
  { code: 'DJ', name: 'Djibouti', capital: 'Djibouti', region: 'Afrika', flag: '🇩🇯' },
  { code: 'DM', name: 'Dominika', capital: 'Roseau', region: 'Amerika', flag: '🇩🇲' },
  // E
  { code: 'EC', name: 'Ekuador', capital: 'Quito', region: 'Amerika', flag: '🇪🇨' },
  { code: 'SV', name: 'El Salvador', capital: 'San Salvador', region: 'Amerika', flag: '🇸🇻' },
  { code: 'ER', name: 'Eritrea', capital: 'Asmara', region: 'Afrika', flag: '🇪🇷' },
  { code: 'EE', name: 'Estonia', capital: 'Tallinn', region: 'Eropa', flag: '🇪🇪' },
  { code: 'SZ', name: 'Eswatini', capital: 'Mbabane', region: 'Afrika', flag: '🇸🇿' },
  { code: 'ET', name: 'Ethiopia', capital: 'Addis Ababa', region: 'Afrika', flag: '🇪🇹' },
  // F
  { code: 'FJ', name: 'Fiji', capital: 'Suva', region: 'Oseania', flag: '🇫🇯' },
  { code: 'PH', name: 'Filipina', capital: 'Manila', region: 'Asia', flag: '🇵🇭' },
  { code: 'FI', name: 'Finlandia', capital: 'Helsinki', region: 'Eropa', flag: '🇫🇮' },
  // G
  { code: 'GA', name: 'Gabon', capital: 'Libreville', region: 'Afrika', flag: '🇬🇦' },
  { code: 'GM', name: 'Gambia', capital: 'Banjul', region: 'Afrika', flag: '🇬🇲' },
  { code: 'GE', name: 'Georgia', capital: 'Tbilisi', region: 'Eropa/Asia', flag: '🇬🇪' },
  { code: 'GH', name: 'Ghana', capital: 'Accra', region: 'Afrika', flag: '🇬🇭' },
  { code: 'GD', name: 'Grenada', capital: "St. George's", region: 'Amerika', flag: '🇬🇩' },
  { code: 'GT', name: 'Guatemala', capital: 'Guatemala City', region: 'Amerika', flag: '🇬🇹' },
  { code: 'GN', name: 'Guinea', capital: 'Conakry', region: 'Afrika', flag: '🇬🇳' },
  { code: 'GY', name: 'Guyana', capital: 'Georgetown', region: 'Amerika', flag: '🇬🇾' },
  // H
  { code: 'HT', name: 'Haiti', capital: 'Port-au-Prince', region: 'Amerika', flag: '🇭🇹' },
  { code: 'HN', name: 'Honduras', capital: 'Tegucigalpa', region: 'Amerika', flag: '🇭🇳' },
  { code: 'HU', name: 'Hungaria', capital: 'Budapest', region: 'Eropa', flag: '🇭🇺' },
  // I
  { code: 'IN', name: 'India', capital: 'New Delhi', region: 'Asia', flag: '🇮🇳' },
  { code: 'ID', name: 'Indonesia', capital: 'Jakarta / Nusantara', region: 'Asia Tenggara', flag: '🇮🇩' },
  { code: 'GB', name: 'Inggris (Britania Raya)', capital: 'London', region: 'Eropa', flag: '🇬🇧' },
  { code: 'IQ', name: 'Irak', capital: 'Baghdad', region: 'Asia', flag: '🇮🇶' },
  { code: 'IR', name: 'Iran', capital: 'Teheran', region: 'Asia', flag: '🇮🇷' },
  { code: 'IE', name: 'Irlandia', capital: 'Dublin', region: 'Eropa', flag: '🇮🇪' },
  { code: 'IS', name: 'Islandia', capital: 'Reykjavík', region: 'Eropa', flag: '🇮🇸' },
  { code: 'IT', name: 'Italia', capital: 'Roma', region: 'Eropa', flag: '🇮🇹' },
  // J
  { code: 'JM', name: 'Jamaika', capital: 'Kingston', region: 'Amerika', flag: '🇯🇲' },
  { code: 'JP', name: 'Jepang', capital: 'Tokyo', region: 'Asia', flag: '🇯🇵' },
  { code: 'DE', name: 'Jerman', capital: 'Berlin', region: 'Eropa', flag: '🇩🇪' },
  // K
  { code: 'KH', name: 'Kamboja', capital: 'Phnom Penh', region: 'Asia Tenggara', flag: '🇰🇭' },
  { code: 'CM', name: 'Kamerun', capital: 'Yaoundé', region: 'Afrika', flag: '🇨🇲' },
  { code: 'CA', name: 'Kanada', capital: 'Ottawa', region: 'Amerika', flag: '🇨🇦' },
  { code: 'KZ', name: 'Kazakhstan', capital: 'Astana', region: 'Asia', flag: '🇰🇿' },
  { code: 'KE', name: 'Kenya', capital: 'Nairobi', region: 'Afrika', flag: '🇰🇪' },
  { code: 'KG', name: 'Kirgizstan', capital: 'Bishkek', region: 'Asia', flag: '🇰🇬' },
  { code: 'CO', name: 'Kolombia', capital: 'Bogotá', region: 'Amerika', flag: '🇨🇴' },
  { code: 'KR', name: 'Korea Selatan', capital: 'Seoul', region: 'Asia', flag: '🇰🇷' },
  { code: 'CR', name: 'Kosta Rika', capital: 'San José', region: 'Amerika', flag: '🇨🇷' },
  { code: 'HR', name: 'Kroasia', capital: 'Zagreb', region: 'Eropa', flag: '🇭🇷' },
  { code: 'CU', name: 'Kuba', capital: 'Havana', region: 'Amerika', flag: '🇨🇺' },
  { code: 'KW', name: 'Kuwait', capital: 'Kuwait City', region: 'Asia', flag: '🇰🇼' },
  // L
  { code: 'LA', name: 'Laos', capital: 'Vientiane', region: 'Asia Tenggara', flag: '🇱🇦' },
  { code: 'LV', name: 'Latvia', capital: 'Riga', region: 'Eropa', flag: '🇱🇻' },
  { code: 'LB', name: 'Lebanon', capital: 'Beirut', region: 'Asia', flag: '🇱🇧' },
  { code: 'LS', name: 'Lesotho', capital: 'Maseru', region: 'Afrika', flag: '🇱🇸' },
  { code: 'LR', name: 'Liberia', capital: 'Monrovia', region: 'Afrika', flag: '🇱🇷' },
  { code: 'LY', name: 'Libya', capital: 'Tripoli', region: 'Afrika', flag: '🇱🇾' },
  { code: 'LI', name: 'Liechtenstein', capital: 'Vaduz', region: 'Eropa', flag: '🇱🇮' },
  { code: 'LT', name: 'Lituania', capital: 'Vilnius', region: 'Eropa', flag: '🇱🇹' },
  { code: 'LU', name: 'Luksemburg', capital: 'Luxembourg', region: 'Eropa', flag: '🇱🇺' },
  // M
  { code: 'MG', name: 'Madagaskar', capital: 'Antananarivo', region: 'Afrika', flag: '🇲🇬' },
  { code: 'MV', name: 'Maladewa', capital: 'Malé', region: 'Asia', flag: '🇲🇻' },
  { code: 'MW', name: 'Malawi', capital: 'Lilongwe', region: 'Afrika', flag: '🇲🇼' },
  { code: 'MY', name: 'Malaysia', capital: 'Kuala Lumpur', region: 'Asia Tenggara', flag: '🇲🇾' },
  { code: 'ML', name: 'Mali', capital: 'Bamako', region: 'Afrika', flag: '🇲🇱' },
  { code: 'MT', name: 'Malta', capital: 'Valletta', region: 'Eropa', flag: '🇲🇹' },
  { code: 'MA', name: 'Maroko', capital: 'Rabat', region: 'Afrika', flag: '🇲🇦' },
  { code: 'MR', name: 'Mauritania', capital: 'Nouakchott', region: 'Afrika', flag: '🇲🇷' },
  { code: 'MU', name: 'Mauritius', capital: 'Port Louis', region: 'Afrika', flag: '🇲🇺' },
  { code: 'MX', name: 'Meksiko', capital: 'Mexico City', region: 'Amerika', flag: '🇲🇽' },
  { code: 'EG', name: 'Mesir', capital: 'Kairo', region: 'Afrika', flag: '🇪🇬' },
  { code: 'MD', name: 'Moldova', capital: 'Chișinău', region: 'Eropa', flag: '🇲🇩' },
  { code: 'MC', name: 'Monako', capital: 'Monako', region: 'Eropa', flag: '🇲🇨' },
  { code: 'MN', name: 'Mongolia', capital: 'Ulaanbaatar', region: 'Asia', flag: '🇲🇳' },
  { code: 'ME', name: 'Montenegro', capital: 'Podgorica', region: 'Eropa', flag: '🇲🇪' },
  { code: 'MZ', name: 'Mozambik', capital: 'Maputo', region: 'Afrika', flag: '🇲🇿' },
  { code: 'MM', name: 'Myanmar', capital: 'Naypyidaw', region: 'Asia Tenggara', flag: '🇲🇲' },
  // N
  { code: 'NA', name: 'Namibia', capital: 'Windhoek', region: 'Afrika', flag: '🇳🇦' },
  { code: 'NP', name: 'Nepal', capital: 'Kathmandu', region: 'Asia', flag: '🇳🇵' },
  { code: 'NE', name: 'Niger', capital: 'Niamey', region: 'Afrika', flag: '🇳🇪' },
  { code: 'NG', name: 'Nigeria', capital: 'Abuja', region: 'Afrika', flag: '🇳🇬' },
  { code: 'NI', name: 'Nikaragua', capital: 'Managua', region: 'Amerika', flag: '🇳🇮' },
  { code: 'NO', name: 'Norwegia', capital: 'Oslo', region: 'Eropa', flag: '🇳🇴' },
  // O
  { code: 'OM', name: 'Oman', capital: 'Muskat', region: 'Asia', flag: '🇴🇲' },
  // P
  { code: 'PK', name: 'Pakistan', capital: 'Islamabad', region: 'Asia', flag: '🇵🇰' },
  { code: 'PS', name: 'Palestina', capital: 'Yerusalem Timur / Ramallah', region: 'Asia', flag: '🇵🇸' },
  { code: 'PA', name: 'Panama', capital: 'Panama City', region: 'Amerika', flag: '🇵🇦' },
  { code: 'CI', name: 'Pantai Gading', capital: 'Yamoussoukro', region: 'Afrika', flag: '🇨🇮' },
  { code: 'PG', name: 'Papua Nugini', capital: 'Port Moresby', region: 'Oseania', flag: '🇵🇬' },
  { code: 'PY', name: 'Paraguay', capital: 'Asunción', region: 'Amerika', flag: '🇵🇾' },
  { code: 'FR', name: 'Prancis', capital: 'Paris', region: 'Eropa', flag: '🇫🇷' },
  { code: 'PE', name: 'Peru', capital: 'Lima', region: 'Amerika', flag: '🇵🇪' },
  { code: 'PL', name: 'Polandia', capital: 'Warsawa', region: 'Eropa', flag: '🇵🇱' },
  { code: 'PT', name: 'Portugal', capital: 'Lisbon', region: 'Eropa', flag: '🇵🇹' },
  // Q
  { code: 'QA', name: 'Qatar', capital: 'Doha', region: 'Asia', flag: '🇶🇦' },
  // R
  { code: 'RO', name: 'Rumania', capital: 'Bukares', region: 'Eropa', flag: '🇷🇴' },
  { code: 'RU', name: 'Rusia', capital: 'Moskow', region: 'Eropa/Asia', flag: '🇷🇺' },
  { code: 'RW', name: 'Rwanda', capital: 'Kigali', region: 'Afrika', flag: '🇷🇼' },
  // S
  { code: 'WS', name: 'Samoa', capital: 'Apia', region: 'Oseania', flag: '🇼🇸' },
  { code: 'SM', name: 'San Marino', capital: 'San Marino', region: 'Eropa', flag: '🇸🇲' },
  { code: 'NZ', name: 'Selandia Baru', capital: 'Wellington', region: 'Oseania', flag: '🇳🇿' },
  { code: 'SN', name: 'Senegal', capital: 'Dakar', region: 'Afrika', flag: '🇸🇳' },
  { code: 'RS', name: 'Serbia', capital: 'Beograd', region: 'Eropa', flag: '🇷🇸' },
  { code: 'SC', name: 'Seychelles', capital: 'Victoria', region: 'Afrika', flag: '🇸🇨' },
  { code: 'SG', name: 'Singapura', capital: 'Singapura', region: 'Asia Tenggara', flag: '🇸🇬' },
  { code: 'CY', name: 'Siprus', capital: 'Nikosia', region: 'Eropa/Asia', flag: '🇨🇾' },
  { code: 'SK', name: 'Slowakia', capital: 'Bratislava', region: 'Eropa', flag: '🇸🇰' },
  { code: 'SI', name: 'Slovenia', capital: 'Ljubljana', region: 'Eropa', flag: '🇸🇮' },
  { code: 'SO', name: 'Somalia', capital: 'Mogadishu', region: 'Afrika', flag: '🇸🇴' },
  { code: 'ES', name: 'Spanyol', capital: 'Madrid', region: 'Eropa', flag: '🇪🇸' },
  { code: 'LK', name: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', region: 'Asia', flag: '🇱🇰' },
  { code: 'SD', name: 'Sudan', capital: 'Khartoum', region: 'Afrika', flag: '🇸🇩' },
  { code: 'SR', name: 'Suriname', capital: 'Paramaribo', region: 'Amerika', flag: '🇸🇷' },
  { code: 'SE', name: 'Swedia', capital: 'Stockholm', region: 'Eropa', flag: '🇸🇪' },
  { code: 'CH', name: 'Swiss', capital: 'Bern', region: 'Eropa', flag: '🇨🇭' },
  { code: 'SY', name: 'Suriah', capital: 'Damaskus', region: 'Asia', flag: '🇸🇾' },
  // T
  { code: 'TW', name: 'Taiwan', capital: 'Taipei', region: 'Asia', flag: '🇹🇼' },
  { code: 'TJ', name: 'Tajikistan', capital: 'Dushanbe', region: 'Asia', flag: '🇹🇯' },
  { code: 'TZ', name: 'Tanzania', capital: 'Dodoma', region: 'Afrika', flag: '🇹🇿' },
  { code: 'TH', name: 'Thailand', capital: 'Bangkok', region: 'Asia Tenggara', flag: '🇹🇭' },
  { code: 'TL', name: 'Timor Leste', capital: 'Dili', region: 'Asia Tenggara', flag: '🇹🇱' },
  { code: 'TG', name: 'Togo', capital: 'Lomé', region: 'Afrika', flag: '🇹🇬' },
  { code: 'TT', name: 'Trinidad & Tobago', capital: 'Port of Spain', region: 'Amerika', flag: '🇹🇹' },
  { code: 'TN', name: 'Tunisia', capital: 'Tunis', region: 'Afrika', flag: '🇹🇳' },
  { code: 'TR', name: 'Turki (Türkiye)', capital: 'Ankara', region: 'Asia/Eropa', flag: '🇹🇷' },
  { code: 'TM', name: 'Turkmenistan', capital: 'Ashgabat', region: 'Asia', flag: '🇹🇲' },
  // U
  { code: 'UG', name: 'Uganda', capital: 'Kampala', region: 'Afrika', flag: '🇺🇬' },
  { code: 'UA', name: 'Ukraina', capital: 'Kyiv', region: 'Eropa', flag: '🇺🇦' },
  { code: 'AE', name: 'Uni Emirat Arab', capital: 'Abu Dhabi', region: 'Asia', flag: '🇦🇪' },
  { code: 'UY', name: 'Uruguay', capital: 'Montevideo', region: 'Amerika', flag: '🇺🇾' },
  { code: 'UZ', name: 'Uzbekistan', capital: 'Tashkent', region: 'Asia', flag: '🇺🇿' },
  // V
  { code: 'VA', name: 'Vatikan', capital: 'Kota Vatikan', region: 'Eropa', flag: '🇻🇦' },
  { code: 'VE', name: 'Venezuela', capital: 'Caracas', region: 'Amerika', flag: '🇻🇪' },
  { code: 'VN', name: 'Vietnam', capital: 'Hanoi', region: 'Asia Tenggara', flag: '🇻🇳' },
  // Y
  { code: 'YE', name: 'Yaman', capital: "Sana'a", region: 'Asia', flag: '🇾🇪' },
  { code: 'JO', name: 'Yordania', capital: 'Amman', region: 'Asia', flag: '🇯🇴' },
  { code: 'GR', name: 'Yunani', capital: 'Athena', region: 'Eropa', flag: '🇬🇷' },
  // Z
  { code: 'ZM', name: 'Zambia', capital: 'Lusaka', region: 'Afrika', flag: '🇿🇲' },
  { code: 'ZW', name: 'Zimbabwe', capital: 'Harare', region: 'Afrika', flag: '🇿🇼' },
];

export const WORLD_COUNTRIES_BY_LETTER: { letter: string; countries: WorldCountry[] }[] = (() => {
  const map = new Map<string, WorldCountry[]>();
  for (const c of WORLD_COUNTRIES_AZ) {
    const letter = c.name.charAt(0).toUpperCase();
    const list = map.get(letter) || [];
    list.push(c);
    map.set(letter, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0], 'id'))
    .map(([letter, countries]) => ({
      letter,
      countries: countries.sort((a, b) => a.name.localeCompare(b.name, 'id')),
    }));
})();
