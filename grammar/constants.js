// =================================================================================================
// Lexer constants: keywords, punctuation, operators, field names, and reserved-word groupings.
//
// Shared by every sub-language module (common, structure, constraints, behavior, metrics).
// =================================================================================================

// Lexer Regular Expressions
// =================================================================================================

// Should we include the ability to define primes?
// Add to end ['′]* so that they *must* only occur in that position, and we may choose to denote an
// equivalence vs. equality relationship between identifiers?
//   foo = foo′ ⇒ false
//   foo ≡ foo′ ⇒ true
const IDENTIFIER = /[\p{Lu}\p{Ll}][\p{Lu}\p{Ll}\p{Nd}]*(_+[\p{Lu}\p{Ll}\p{Nd}]+)*/;

// language: a two-letter language code from ISO 639-1 or a three-letter code from ISO 639-2
//     4-char: reserved
//     5-8 char: registered language subtag
// extended: zero to 3 selected 3-char ISO 639 codes
// Script: ISO 15924 code in title case
// region: either 2 character ISO 3166-1 code or 3 digit UN M.49 code
// this type does not support extensions or private-use components.
const STRING_LANG_TAG = /@[a-z]{2,8}(-[A-Z]{3}){0,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|[0-9]{3}))?/;

const CONTROLLED_LANG_TAG = /@[a-z]{2,3}(-[A-Z][A-Za-z]{1,9})?/;

// Standard, printable, characters
const CHAR_PRINTABLE = /[^\x00-\x08\x0B-\x1F\x7F\\\"]/;

// Single character escapes
const CHAR_SINGLE_ESC = /\\[\"\\\/abefnrtv]/;

// Unicode escape codes
const CHAR_UNICODE_ESC = /\\u\{[0-9a-fA-F]{2,6}\}/;

const NUM_SIGN_STR = '[+\\-]?';
const NUM_UNSIGNED_NOZERO_STR = '[1-9][0-9]*';
const NUM_UNSIGNED_STR = '(0|' + NUM_UNSIGNED_NOZERO_STR + ')';
const NUM_INTEGER_STR = NUM_SIGN_STR + NUM_UNSIGNED_STR;
const NUM_RATIONAL_STR = NUM_INTEGER_STR + '[\\/⁄](' + NUM_UNSIGNED_NOZERO_STR + ')';
const NUM_DECIMAL_STR = NUM_INTEGER_STR + '(\\.[0-9]+)';
const NUM_DOUBLE_STR = NUM_DECIMAL_STR + '[eE]' + NUM_INTEGER_STR;

const NUM_UNSIGNED = RegExp(NUM_UNSIGNED_STR);
const NUM_INTEGER = RegExp(NUM_INTEGER_STR);
const NUM_RATIONAL = RegExp(NUM_RATIONAL_STR);
const NUM_DECIMAL = RegExp(NUM_DECIMAL_STR);
const NUM_DOUBLE = RegExp(NUM_DOUBLE_STR);

const NUM_BYTE_HEX = /[0-9A-Fa-f]{2}/;

// =================================================================================================
// Lexer Constant Strings
// =================================================================================================

const KW_ARITH_MODULO = 'mod';
const KW_AS = 'as';
const KW_ASSERT = 'assert';
const KW_BICONDITIONAL = 'iff';
const KW_CLASS = 'class';
const KW_DATATYPE = 'datatype';
const KW_DEF = 'def';
const KW_DIMENSION = 'dimension';
const KW_END = 'end';
const KW_ENTITY = 'entity';
const KW_ENUM = 'enum';
const KW_EVENT = 'event';
const KW_EXISTENTIAL = 'exists';
const KW_EXISTENTIAL_1 = 'exists!';
const KW_FROM = 'from';
const KW_GROUP = 'group';
const KW_IDENTITY = 'identity';
const KW_IMPLICATION = 'implies';
const KW_IMPORT = 'import';
const KW_FOR = 'for';
const KW_IS = 'is';
const KW_LOGICAL_AND = 'and';
const KW_LOGICAL_OR = 'or';
const KW_LOGICAL_XOR = 'xor';
const KW_MODULE = 'module';
const KW_METRIC = 'metric';
const KW_NEGATION = 'not';
const KW_NONUNIQUE = 'nonunique';
const KW_OF = 'of';
const KW_ON = 'on';
const KW_OPAQUE = 'opaque';
const KW_ORDERED = 'ordered';
const KW_PARENT = 'parent';
const KW_PROPERTY = 'property';
const KW_RDF = 'rdf';
const KW_RDF_A = 'a';
const KW_RDF_TYPE = 'type';
const KW_REF = 'ref';
const KW_SELF = 'self';
const KW_SET_COMPLEMENT = 'complement';
const KW_SET_DIFFERENCE = 'difference';
const KW_SET_DISUNION = 'disunion';
const KW_SET_INTERSECTION = 'intersects';
const KW_SET_MEMBERSHIP = 'in';
const KW_SET_PRODUCT = 'product';
const KW_SET_SUBSET = 'subset';
const KW_SET_SUBSETEQ = 'subseteq';
const KW_SET_SUPSET = 'supset';
const KW_SET_SUPSETEQ = 'supseteq';
const KW_SET_UNION = 'union';
const KW_SOURCE = 'source';
const KW_STRUCTURE = 'structure';
const KW_UNION = 'union';
const KW_UNIQUE = 'unique';
const KW_UNIVERSAL = 'forall';
const KW_UNKNOWN = 'unknown';
const KW_UNORDERED = 'unordered';
const KW_VERSION = 'version';
const KW_WITH = 'with';
const KW_WITHOUT = 'without';

// Pseudo-Keywords for XSD datatype facets
const KWF_EXPLICIT_TIMEZONE = 'explicitTimezone';
const KWF_FIXED = 'fixed';
const KWF_FRACTION_DIGITS = 'fractionDigits';
const KWF_LENGTH = 'length';
const KWF_MAX_EXCLUSIVE = 'maxExclusive';
const KWF_MAX_INCLUSIVE = 'maxInclusive';
const KWF_MAX_LENGTH = 'maxLength';
const KWF_MIN_EXCLUSIVE = 'minExclusive';
const KWF_MIN_INCLUSIVE = 'minInclusive';
const KWF_MIN_LENGTH = 'minLength';
const KWF_PATTERN = 'pattern';
const KWF_TOTAL_DIGITS = 'totalDigits';
const KWF_TZ_OPTIONAL = 'optional';
const KWF_TZ_PROHIBITED = 'prohibited';
const KWF_TZ_REQUIRED = 'required';

// Pseudo-Keywords for builtin type names
const KWT_ANY_URI = 'anyURI';
const KWT_BASE64_BINARY = 'base64Binary';
const KWT_BINARY = 'binary';
const KWT_BOOLEAN = 'boolean';
const KWT_BYTE = 'byte';
const KWT_DATE = 'date';
const KWT_DATE_TIME = 'dateTime';
const KWT_DATE_TIME_STAMP = 'dateTimeStamp';
const KWT_DAY_TIME_DURATION = 'dayTimeDuration';
const KWT_DECIMAL = 'decimal';
const KWT_DOUBLE = 'double';
const KWT_DURATION = 'duration';
const KWT_FLOAT = 'float';
const KWT_G_DAY = 'gDay';
const KWT_G_MONTH = 'gMonth';
const KWT_G_MONTH_DAY = 'gMonthDay';
const KWT_G_YEAR = 'gYear';
const KWT_G_YEAR_MONTH = 'gYearMonth';
const KWT_HEX_BINARY = 'hexBinary';
const KWT_INT = 'int';
const KWT_INTEGER = 'integer';
const KWT_IRI = 'iri';
const KWT_LANGUAGE = 'language';
const KWT_LONG = 'long';
const KWT_NEGATIVE_INTEGER = 'negativeInteger';
const KWT_NON_NEGATIVE_INTEGER = 'nonNegativeInteger';
const KWT_NON_POSITIVE_INTEGER = 'nonPositiveInteger';
const KWT_NORMALIZED_STRING = 'normalizedString';
const KWT_NOTHING = 'Nothing';
const KWT_POSITIVE_INTEGER = 'positiveInteger';
const KWT_RATIONAL = 'rational';
const KWT_REAL = 'real';
const KWT_SHORT = 'short';
const KWT_STRING = 'string';
const KWT_THING = 'Thing';
const KWT_TIME = 'time';
const KWT_TOKEN = 'token';
const KWT_UNSIGNED = 'unsigned';
const KWT_UNSIGNED_BYTE = 'unsignedByte';
const KWT_UNSIGNED_INT = 'unsignedInt';
const KWT_UNSIGNED_LONG = 'unsignedLong';
const KWT_UNSIGNED_SHORT = 'unsignedShort';
const KWT_YEAR_MONTH_DURATION = 'yearMonthDuration';

const P_ANNOTATE_PRE = '@';
const P_PARAMS_END = ')';
const P_PARAMS_START = '(';
const P_PATH_SEP = '::';
const P_QID_SEP = ':';
const P_QSENTENCE_SEP = ',';
const P_RESTRICT_END = '}';
const P_RESTRICT_START = '{';
const P_SEQ_END = ']';
const P_SEQ_START = '[';
const P_SEQ_BUILD_END = '}';
const P_SEQ_BUILD_START = '{';
const P_DOUBLE_QUOTE = '"';
const P_IRI_END = '>';
const P_IRI_START = '<';
const P_BINARY_END = ']';
const P_BINARY_START = '#[';
const P_SEQ_BUILD_SEP = '|'; // ‘Such that’ marker in set-builder notation

const OP_ARITH_ADD = '+';
const OP_ARITH_DIVIDE = '/';
const OP_ARITH_DIVIDE_ALT = '÷';
const OP_ARITH_MODULO = '%';
const OP_ARITH_MULTIPLY = '*';
const OP_ARITH_MULTIPLY_ALT = '×';
const OP_ARITH_SUBTRACT = '-';
const OP_ASSIGNMENT = "=";
const OP_BICONDITIONAL = '<==>';
const OP_BICONDITIONAL_ALT = '⇔';
const OP_EQUATION = OP_ASSIGNMENT;
const OP_EQUIVALENCE = '≍';
const OP_NEG_EQUIVALENCE = '≭';
const OP_STRICT_EQUIVALENCE = '≣';
const OP_EXISTENTIAL_ALT = '∃';
const OP_EXISTENTIAL_1_ALT = '∃!';
const OP_NEG_EXISTENTIAL_ALT = '∄';
const OP_FN_COMPOSITION = '.';
const OP_FN_COMPOSITION_ALT = '∘';
const OP_FN_DEFINITION = ':=';
const OP_FN_DEFINITION_ALT = '≔';
const OP_IMPLICATION = '==>';
const OP_IMPLICATION_ALT = '⇒';
const OP_INEQUAL_GT = '>';
const OP_INEQUAL_GTEQ = '>=';
const OP_INEQUAL_GTEQ_ALT = '≥';
const OP_INEQUAL_LT = '<';
const OP_INEQUAL_LTEQ = '<=';
const OP_INEQUAL_LTEQ_ALT = '≤';
const OP_INEQUAL_NE = '/=';
const OP_INEQUAL_NE_ALT = '≠';
const OP_LOGICAL_AND_ALT = '∧';
const OP_LOGICAL_OR_ALT = '∨';
const OP_LOGICAL_XOR_ALT = '⊻';
const OP_NEGATION_ALT = '¬';
const OP_RANGE = '..';
const OP_SET_COMPLEMENT_ALT = '∖';
const OP_SET_DIFFERENCE_ALT = '△';
const OP_SET_DISUNION_ALT = '⊔';
const OP_SET_INTERSECTION_ALT = '∩';
const OP_SET_MEMBERSHIP_ALT = '∈';
const OP_SET_NOT_MEMBERSHIP_ALT = '∉';
const OP_SET_PRODUCT_ALT = '∏';
const OP_SET_SUBSETEQ_ALT = '⊆';
const OP_SET_SUBSET_ALT = '⊂';
const OP_SET_SUPSETEQ_ALT = '⊇';
const OP_SET_SUPSET_ALT = '⊃';
const OP_SET_UNION_ALT = '∪';
const OP_TY_COMBINES = '+';
const OP_TY_HAS_TYPE = '->';
const OP_TY_HAS_TYPE_ALT = '→';
const OP_TY_RESTRICT = '<-';
const OP_TY_RESTRICT_ALT = '←';
const OP_UNIVERSAL_ALT = '∀';

const WILDCARD = '_';

const VALUE_FALSE = 'false';
const VALUE_FALSE_ALT = '⊥';
const VALUE_TRUE = 'true';
const VALUE_TRUE_ALT = '⊤';

const VALUE_EMPTY = '∅';

// =================================================================================================
// Grammar field names, internal
// =================================================================================================

const F_ARGUMENT = 'argument';
const F_BASE = 'base';
const F_BINDING = 'binding';
const F_BODY = 'body';
const F_CARDINALITY = 'cardinality';
const F_CLASS = 'class';
const F_DOMAIN = 'domain';
const F_ELEMENT = 'element';
const F_EMPTY = 'empty';
const F_EVENT = 'event';
const F_FACET = 'facet';
const F_FROM = 'from';
const F_FUNCTION = 'function';
const F_IDENTITY = 'identity';
const F_IS_FIXED = 'is_fixed';
const F_LANGUAGE = 'language';
const F_LHS = 'lhs';
const F_MAX = 'max';
const F_MEMBER = 'member';
const F_MIN = 'min';
const F_MODULE = 'module';
const F_NAME = 'name';
const F_OPAQUE = 'opaque';
const F_OPERATOR = 'operator';
const F_ORDERING = 'ordering';
const F_PARAMETER = 'parameter';
const F_PARENT = 'parent';
const F_PREDICATE = 'predicate';
const F_PROPERTY = 'property';
const F_QUANTIFIER = 'quantifier';
const F_RANGE = 'range';
const F_REFERENT = 'referent';
const F_RELATION = 'relation';
const F_RENAME = 'rename';
const F_RESTRICTION = 'restriction';
const F_RHS = 'rhs';
const F_SEGMENT = 'segment';
const F_SIGNATURE = 'signature';
const F_SOURCE = 'source';
const F_SUBJECT = 'subject';
const F_TARGET = 'target';
const F_TYPE = 'type';
const F_UNIQUENESS = 'uniqueness';
const F_VALUE = 'value';
const F_VARIABLE = 'variable';
const F_VERSION_INFO = 'version_info';
const F_VERSION_URI = 'version_uri';
const F_WILDCARD = 'wildcard';

// =================================================================================================
// Reserved Word Groupings
// =================================================================================================

const RW_GLOBAL = [
    KW_AS,
    KW_ASSERT,
    KW_CLASS,
    KW_DATATYPE,
    KW_DIMENSION,
    KW_END,
    KW_ENTITY,
    KW_ENUM,
    KW_EVENT,
    KW_FROM,
    KW_GROUP,
    KW_IMPORT,
    KW_IS,
    KW_METRIC,
    KW_MODULE,
    KW_OF,
    KW_PROPERTY,
    KW_RDF,
    KW_STRUCTURE,
    KW_UNION,
    KW_UNKNOWN
];

const RW_MIXIN_CLAUSE = [
    KW_WITH,
    KW_WITHOUT
];

const RW_DEFN_FROM = [
    ...RW_MIXIN_CLAUSE,
    KW_FROM
];

const RW_SOURCE_ENTITY = [
    ...RW_MIXIN_CLAUSE,
    KW_SOURCE
];

const RW_BUILTIN_TYPES = [
    // Classes from OWL
    KWT_THING,
    KWT_NOTHING,
    // Datatypes from OWL
    KWT_REAL,
    KWT_RATIONAL,
    // XML Schema 1.1 part 2, datatypes:
    //   Primitive datatypes
    KWT_ANY_URI,
    KWT_BASE64_BINARY,
    KWT_BOOLEAN,
    KWT_DATE,
    KWT_DATE_TIME,
    KWT_DECIMAL,
    KWT_DOUBLE,
    KWT_DURATION,
    KWT_FLOAT,
    KWT_G_DAY,
    KWT_G_MONTH,
    KWT_G_MONTH_DAY,
    KWT_G_YEAR_MONTH,
    KWT_G_YEAR,
    KWT_HEX_BINARY,
    KWT_STRING,
    KWT_TIME,
    //   Derived date and time datatypes
    KWT_DATE_TIME_STAMP,
    KWT_DAY_TIME_DURATION,
    KWT_YEAR_MONTH_DURATION,
    //   Derived numeric datatypes
    KWT_INTEGER,
    KWT_LONG,
    KWT_INT,
    KWT_SHORT,
    KWT_BYTE,
    KWT_NON_NEGATIVE_INTEGER,
    KWT_POSITIVE_INTEGER,
    KWT_UNSIGNED_LONG,
    KWT_UNSIGNED_INT,
    KWT_UNSIGNED,
    KWT_UNSIGNED_SHORT,
    KWT_UNSIGNED_BYTE,
    KWT_NON_POSITIVE_INTEGER,
    KWT_NEGATIVE_INTEGER,
    //   Derived string datatypes
    KWT_NORMALIZED_STRING,
    KWT_TOKEN,
    KWT_LANGUAGE,
    // SDML legacy datatypes
    KWT_BINARY, // synonym for hexBinary
    KWT_IRI     // synonym for anyURI
];

const RW_OPERATORS_AND_QUANTIFIERS = [
    KW_ARITH_MODULO,
    KW_BICONDITIONAL,
    KW_EXISTENTIAL,
    KW_IMPLICATION,
    KW_LOGICAL_AND,
    KW_LOGICAL_OR,
    KW_LOGICAL_XOR,
    KW_NEGATION,
    KW_SET_COMPLEMENT,
    KW_SET_INTERSECTION,
    KW_SET_MEMBERSHIP,
    KW_SET_PRODUCT,
    KW_SET_SUBSET,
    KW_SET_SUBSETEQ,
    KW_SET_SUPSET,
    KW_SET_SUPSETEQ,
    KW_UNIVERSAL,
];

module.exports = {
    IDENTIFIER, STRING_LANG_TAG, CONTROLLED_LANG_TAG, CHAR_PRINTABLE, CHAR_SINGLE_ESC,
    CHAR_UNICODE_ESC, NUM_SIGN_STR, NUM_UNSIGNED_NOZERO_STR, NUM_UNSIGNED_STR, NUM_INTEGER_STR,
    NUM_RATIONAL_STR, NUM_DECIMAL_STR, NUM_DOUBLE_STR, NUM_UNSIGNED, NUM_INTEGER, NUM_RATIONAL,
    NUM_DECIMAL, NUM_DOUBLE, NUM_BYTE_HEX, KW_ARITH_MODULO, KW_AS, KW_ASSERT, KW_BICONDITIONAL,
    KW_CLASS, KW_DATATYPE, KW_DEF, KW_DIMENSION, KW_END, KW_ENTITY, KW_ENUM, KW_EVENT,
    KW_EXISTENTIAL, KW_EXISTENTIAL_1, KW_FROM, KW_GROUP, KW_IDENTITY, KW_IMPLICATION, KW_IMPORT,
    KW_FOR, KW_IS, KW_LOGICAL_AND, KW_LOGICAL_OR, KW_LOGICAL_XOR, KW_MODULE, KW_METRIC,
    KW_NEGATION, KW_NONUNIQUE, KW_OF, KW_ON, KW_OPAQUE, KW_ORDERED, KW_PARENT, KW_PROPERTY,
    KW_RDF, KW_RDF_A, KW_RDF_TYPE, KW_REF, KW_SELF, KW_SET_COMPLEMENT, KW_SET_DIFFERENCE,
    KW_SET_DISUNION, KW_SET_INTERSECTION, KW_SET_MEMBERSHIP, KW_SET_PRODUCT, KW_SET_SUBSET,
    KW_SET_SUBSETEQ, KW_SET_SUPSET, KW_SET_SUPSETEQ, KW_SET_UNION, KW_SOURCE, KW_STRUCTURE,
    KW_UNION, KW_UNIQUE, KW_UNIVERSAL, KW_UNKNOWN, KW_UNORDERED, KW_VERSION, KW_WITH, KW_WITHOUT,
    KWF_EXPLICIT_TIMEZONE, KWF_FIXED, KWF_FRACTION_DIGITS, KWF_LENGTH, KWF_MAX_EXCLUSIVE,
    KWF_MAX_INCLUSIVE, KWF_MAX_LENGTH, KWF_MIN_EXCLUSIVE, KWF_MIN_INCLUSIVE, KWF_MIN_LENGTH,
    KWF_PATTERN, KWF_TOTAL_DIGITS, KWF_TZ_OPTIONAL, KWF_TZ_PROHIBITED, KWF_TZ_REQUIRED,
    KWT_ANY_URI, KWT_BASE64_BINARY, KWT_BINARY, KWT_BOOLEAN, KWT_BYTE, KWT_DATE, KWT_DATE_TIME,
    KWT_DATE_TIME_STAMP, KWT_DAY_TIME_DURATION, KWT_DECIMAL, KWT_DOUBLE, KWT_DURATION, KWT_FLOAT,
    KWT_G_DAY, KWT_G_MONTH, KWT_G_MONTH_DAY, KWT_G_YEAR, KWT_G_YEAR_MONTH, KWT_HEX_BINARY,
    KWT_INT, KWT_INTEGER, KWT_IRI, KWT_LANGUAGE, KWT_LONG, KWT_NEGATIVE_INTEGER,
    KWT_NON_NEGATIVE_INTEGER, KWT_NON_POSITIVE_INTEGER, KWT_NORMALIZED_STRING, KWT_NOTHING,
    KWT_POSITIVE_INTEGER, KWT_RATIONAL, KWT_REAL, KWT_SHORT, KWT_STRING, KWT_THING, KWT_TIME,
    KWT_TOKEN, KWT_UNSIGNED, KWT_UNSIGNED_BYTE, KWT_UNSIGNED_INT, KWT_UNSIGNED_LONG,
    KWT_UNSIGNED_SHORT, KWT_YEAR_MONTH_DURATION, P_ANNOTATE_PRE, P_PARAMS_END, P_PARAMS_START,
    P_PATH_SEP, P_QID_SEP, P_QSENTENCE_SEP, P_RESTRICT_END, P_RESTRICT_START, P_SEQ_END,
    P_SEQ_START, P_SEQ_BUILD_END, P_SEQ_BUILD_START, P_DOUBLE_QUOTE, P_IRI_END, P_IRI_START,
    P_BINARY_END, P_BINARY_START, P_SEQ_BUILD_SEP, OP_ARITH_ADD, OP_ARITH_DIVIDE,
    OP_ARITH_DIVIDE_ALT, OP_ARITH_MODULO, OP_ARITH_MULTIPLY, OP_ARITH_MULTIPLY_ALT,
    OP_ARITH_SUBTRACT, OP_ASSIGNMENT, OP_BICONDITIONAL, OP_BICONDITIONAL_ALT, OP_EQUATION,
    OP_EQUIVALENCE, OP_NEG_EQUIVALENCE, OP_STRICT_EQUIVALENCE,
    OP_EXISTENTIAL_ALT, OP_EXISTENTIAL_1_ALT, OP_NEG_EXISTENTIAL_ALT, OP_FN_COMPOSITION,
    OP_FN_COMPOSITION_ALT, OP_FN_DEFINITION, OP_FN_DEFINITION_ALT, OP_IMPLICATION,
    OP_IMPLICATION_ALT, OP_INEQUAL_GT, OP_INEQUAL_GTEQ, OP_INEQUAL_GTEQ_ALT, OP_INEQUAL_LT,
    OP_INEQUAL_LTEQ, OP_INEQUAL_LTEQ_ALT, OP_INEQUAL_NE, OP_INEQUAL_NE_ALT, OP_LOGICAL_AND_ALT,
    OP_LOGICAL_OR_ALT, OP_LOGICAL_XOR_ALT, OP_NEGATION_ALT, OP_RANGE, OP_SET_COMPLEMENT_ALT,
    OP_SET_DIFFERENCE_ALT, OP_SET_DISUNION_ALT, OP_SET_INTERSECTION_ALT, OP_SET_MEMBERSHIP_ALT,
    OP_SET_NOT_MEMBERSHIP_ALT, OP_SET_PRODUCT_ALT, OP_SET_SUBSETEQ_ALT, OP_SET_SUBSET_ALT,
    OP_SET_SUPSETEQ_ALT, OP_SET_SUPSET_ALT, OP_SET_UNION_ALT, OP_TY_COMBINES, OP_TY_HAS_TYPE,
    OP_TY_HAS_TYPE_ALT, OP_TY_RESTRICT, OP_TY_RESTRICT_ALT, OP_UNIVERSAL_ALT, WILDCARD,
    VALUE_FALSE, VALUE_FALSE_ALT, VALUE_TRUE, VALUE_TRUE_ALT, VALUE_EMPTY, F_ARGUMENT, F_BASE,
    F_BINDING, F_BODY, F_CARDINALITY, F_CLASS, F_DOMAIN, F_ELEMENT, F_EMPTY, F_EVENT, F_FACET,
    F_FROM, F_FUNCTION, F_IDENTITY, F_IS_FIXED, F_LANGUAGE, F_LHS, F_MAX, F_MEMBER, F_MIN,
    F_MODULE, F_NAME, F_OPAQUE, F_OPERATOR, F_ORDERING, F_PARAMETER, F_PARENT, F_PREDICATE,
    F_PROPERTY, F_QUANTIFIER, F_RANGE, F_REFERENT, F_RELATION, F_RENAME, F_RESTRICTION, F_RHS,
    F_SEGMENT, F_SIGNATURE, F_SOURCE, F_SUBJECT, F_TARGET, F_TYPE, F_UNIQUENESS, F_VALUE,
    F_VARIABLE, F_VERSION_INFO, F_VERSION_URI, F_WILDCARD, RW_GLOBAL, RW_MIXIN_CLAUSE,
    RW_DEFN_FROM, RW_SOURCE_ENTITY, RW_BUILTIN_TYPES, RW_OPERATORS_AND_QUANTIFIERS
};
