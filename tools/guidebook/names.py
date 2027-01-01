"""How countries are called in headings, titles and addresses."""

import re
import unicodedata

import atlas


# "Ethiopian coffee". A country that is missing here gets "coffee in …", because its adjective is
# unusual or could mean a neighbour as well.
ADJECTIVE = dict(
    line.split(':')
    for line in """AD:Andorran AE:Emirati AF:Afghan AL:Albanian AM:Armenian AO:Angolan AR:Argentine AT:Austrian AU:Australian
    AZ:Azerbaijani BA:Bosnian BB:Barbadian BD:Bangladeshi BE:Belgian BG:Bulgarian BH:Bahraini BI:Burundian
    BJ:Beninese BN:Bruneian BO:Bolivian BR:Brazilian BS:Bahamian BT:Bhutanese BY:Belarusian BZ:Belizean CA:Canadian
    CD:Congolese CH:Swiss CI:Ivorian CL:Chilean CM:Cameroonian CN:Chinese CO:Colombian CR:Costa_Rican CU:Cuban
    CV:Cape_Verdean CY:Cypriot CZ:Czech DE:German DJ:Djiboutian DK:Danish DO:Dominican DZ:Algerian EC:Ecuadorian
    EE:Estonian EG:Egyptian ER:Eritrean ES:Spanish ET:Ethiopian FI:Finnish FJ:Fijian FM:Micronesian FR:French
    GA:Gabonese GB:British GD:Grenadian GE:Georgian GH:Ghanaian GM:Gambian GN:Guinean GR:Greek GT:Guatemalan
    GY:Guyanese HN:Honduran HR:Croatian HT:Haitian HU:Hungarian ID:Indonesian IE:Irish IL:Israeli IN:Indian IQ:Iraqi
    IR:Iranian IS:Icelandic IT:Italian JM:Jamaican JO:Jordanian JP:Japanese KE:Kenyan KG:Kyrgyz KH:Cambodian
    KM:Comorian KP:North_Korean KR:South_Korean KW:Kuwaiti KZ:Kazakh LA:Lao LB:Lebanese LC:Saint_Lucian
    LK:Sri_Lankan LR:Liberian LT:Lithuanian LV:Latvian LY:Libyan MA:Moroccan MD:Moldovan ME:Montenegrin MG:Malagasy
    MH:Marshallese MK:Macedonian ML:Malian MN:Mongolian MR:Mauritanian MT:Maltese MU:Mauritian MV:Maldivian
    MW:Malawian MX:Mexican MY:Malaysian MZ:Mozambican NA:Namibian NG:Nigerian NI:Nicaraguan NL:Dutch NO:Norwegian
    NP:Nepali NR:Nauruan NZ:New_Zealand OM:Omani PA:Panamanian PE:Peruvian PG:Papua_New_Guinean PH:Filipino
    PK:Pakistani PL:Polish PS:Palestinian PT:Portuguese PW:Palauan PY:Paraguayan QA:Qatari RO:Romanian RS:Serbian
    RU:Russian RW:Rwandan SA:Saudi SC:Seychellois SD:Sudanese SE:Swedish SG:Singaporean SI:Slovenian SK:Slovak
    SL:Sierra_Leonean SN:Senegalese SO:Somali SR:Surinamese SS:South_Sudanese SV:Salvadoran SY:Syrian TD:Chadian
    TG:Togolese TH:Thai TJ:Tajik TL:Timorese TM:Turkmen TN:Tunisian TO:Tongan TR:Turkish TV:Tuvaluan TW:Taiwanese
    TZ:Tanzanian UA:Ukrainian UG:Ugandan US:American UY:Uruguayan UZ:Uzbek VE:Venezuelan VN:Vietnamese WS:Samoan
    XK:Kosovar YE:Yemeni ZA:South_African ZM:Zambian ZW:Zimbabwean""".split()
)

# names under which people also look for a country
ALSO = {
    'AE': 'UAE',
    'BA': 'Bosnia',
    'CD': 'DR Congo',
    'CG': 'Congo-Brazzaville',
    'CI': 'Ivory Coast',
    'CV': 'Cape Verde',
    'CZ': 'Czech Republic',
    'FM': 'Federated States of Micronesia',
    'GB': 'UK',
    'KR': 'Korea',
    'MM': 'Burma',
    'NL': 'Holland',
    'PG': 'PNG',
    'SZ': 'Swaziland',
    'TL': 'East Timor',
    'TR': 'Turkey',
    'US': 'USA',
    'VA': 'Holy See',
}

# "Congo (Republic)" is fine on a map, but not in the middle of a sentence
NAME = {'CG': 'Republic of the Congo'}

# an address must never change once it is public: links and search engines point to it

# the way of brewing that stands for a country: as RITUAL in src/world/globe.js
RITUAL = {
    'jebena': ('Jebena', 'a clay pot, poured in three rounds'),
    'cezve': ('Cezve', 'foam raised in a small pot'),
    'dallah': ('Dallah', 'light roast with cardamom in tiny cups'),
    'phin': ('Phin', 'a slow metal drip'),
    'moka': ('Moka pot', 'steam pressure on the stove'),
    'espresso': ('Espresso', 'a short shot under pressure'),
    'sock': ('Cloth filter', 'dripped through a cotton sock'),
    'pull': ('Pulled coffee', 'poured from a height'),
    'kaapi': ('Filter kaapi', 'a metal filter and a tumbler'),
    'pour': ('Pour-over', 'water poured by hand'),
    'press': ('Press pot', 'steeped, then plunged'),
    'pot': ('Boiled pot', 'grounds boiled in the pot'),
    'siphon': ('Siphon', 'vacuum and flame'),
    'touba': ('Café Touba', 'roasted with Selim pepper'),
    'shake': ('Whipped or instant', 'beaten or stirred in the cup'),
    'glass': ('In the glass', 'grounds left to sink'),
    'flip': ('Flip pot', 'the Neapolitan pot that is turned over'),
}


def fold(s):
    """Lower case without accents, for sorting and for addresses."""
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
    for a, b in (
        ('đ', 'd'),
        ('Đ', 'D'),
        ('ı', 'i'),
        ('ø', 'o'),
        ('Ø', 'O'),
        ('ł', 'l'),
        ('Ł', 'L'),
        ('ß', 'ss'),
        ('æ', 'ae'),
    ):
        s = s.replace(a, b)
    return s.lower()


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', fold(s)).strip('-')


def address(iso):
    """The folder of a country in guide/. It stands in the data: a page keeps it even if the country changes its name."""
    return atlas.world()['c'][iso]['page']


def name(iso):
    return NAME.get(iso) or atlas.world()['c'][iso]['n']


def the(iso):
    """'the Netherlands', but 'Nepal'."""
    return ('the ' if iso in atlas.THE else '') + name(iso)


def plain(iso):
    """'Türkiye (Turkey)', for the place where the other name helps."""
    return name(iso) + (f' ({ALSO[iso]})' if iso in ALSO else '')


def coffee(iso):
    """'Ethiopian coffee', or 'Coffee in Togo'."""
    a = ADJECTIVE.get(iso)
    return f'{a.replace("_", " ")} coffee' if a else f'Coffee in {the(iso)}'


def of(iso, what):
    """'Ethiopian coffee recipes', or 'Coffee recipes from Togo'."""
    a = ADJECTIVE.get(iso)
    return f'{a.replace("_", " ")} coffee {what}' if a else f'Coffee {what} from {the(iso)}'


def cuisine(iso):
    return ADJECTIVE.get(iso, name(iso)).replace('_', ' ')
