// =================================================================================================
// Common / shared rules
//
// Identifiers, literal values, built-in type names, generic type
// operators, comments, and other rules used by more than one sub-language module.
// =================================================================================================

const {
    CHAR_PRINTABLE, CHAR_SINGLE_ESC, CHAR_UNICODE_ESC, F_DOMAIN, F_ELEMENT, F_EMPTY, F_LANGUAGE,
    F_MEMBER, F_MODULE, F_NAME, F_ORDERING, F_RANGE, F_UNIQUENESS, F_VALUE, IDENTIFIER,
    KW_RDF_A, KW_RDF_TYPE, NUM_BYTE_HEX, NUM_DECIMAL, NUM_DOUBLE, NUM_INTEGER, NUM_RATIONAL,
    NUM_UNSIGNED, OP_TY_COMBINES, OP_TY_HAS_TYPE, OP_TY_HAS_TYPE_ALT, OP_TY_RESTRICT,
    OP_TY_RESTRICT_ALT, P_BINARY_END, P_BINARY_START, P_DOUBLE_QUOTE, P_IRI_END, P_IRI_START,
    P_QID_SEP, RW_BUILTIN_TYPES, STRING_LANG_TAG, VALUE_EMPTY, VALUE_FALSE, VALUE_FALSE_ALT,
    VALUE_TRUE, VALUE_TRUE_ALT, WILDCARD
} = require('./constants');
const {
    optional_field, parameters, restriction, sequence_of_many
} = require('./helpers');

module.exports = {
    identifier: $ => token(IDENTIFIER),

    qualified_identifier: $ => seq(
        field(F_MODULE, $.identifier),
        token.immediate(P_QID_SEP),
        field(F_MEMBER, $.identifier)
    ),

    identifier_reference: $ => choice(
        $.qualified_identifier,
        $.identifier
    ),

    value: $ => choice(
        $.simple_value,
        $.value_constructor,
        $.mapping_value,
        $.identifier_reference,
        $.sequence_of_values
    ),

    simple_value: $ => choice(
        $.boolean,
        $.unsigned,
        $.rational, // rational :> integer
        $.double,   // double   :> decimal
        $.decimal,  // decimal  :> integer
        $.integer,  // integer  :> unsigned
        $.string,
        $.iri,
        $.binary
    ),

    boolean: $ => choice(
        $.boolean_truth,
        $.boolean_falsity
    ),

    boolean_truth: $ => choice(
        VALUE_TRUE,
        VALUE_TRUE_ALT,
    ),

    boolean_falsity: $ => choice(
        VALUE_FALSE,
        VALUE_FALSE_ALT,
    ),

    unsigned: $ => token(
        NUM_UNSIGNED
    ),

    rational: $ => token(
        NUM_RATIONAL
    ),

    double: $ => token(
        NUM_DOUBLE
    ),

    decimal: $ => token(
        NUM_DECIMAL
    ),

    integer: $ => token(
        NUM_INTEGER
    ),

    string: $ => seq(
        $.quoted_string,
        optional_field(F_LANGUAGE, $.language_tag)
    ),

    quoted_string: $ => token(
        seq(
            token.immediate(P_DOUBLE_QUOTE),
            repeat(
                choice(
                    CHAR_PRINTABLE,
                    CHAR_SINGLE_ESC,
                    CHAR_UNICODE_ESC
                )
            ),
            token.immediate(P_DOUBLE_QUOTE),
        )
    ),

    language_tag: $ => token.immediate(
        prec(1, STRING_LANG_TAG)
    ),

    // From <https://github.com/BonaBeavis/tree-sitter-turtle/blob/main/grammar.js>
    iri: $ => seq(
        P_IRI_START,
        token.immediate(
            repeat(
                choice(
                    /([^<>"{}|^`\\\x00-\x20])/,
                    /(\\u[0-9A-Fa-f]{4}|\\U[0-9A-Fa-f]{8})/
                )
            )
        ),
        token.immediate(
            P_IRI_END
        )
    ),

    // hex encoded binary, a sequence of hex bytes.
    binary: $ => seq(
        P_BINARY_START,
        repeat(
            field(F_ELEMENT, $.hex_byte)
        ),
        P_BINARY_END
    ),

    hex_byte: $ => token(
        NUM_BYTE_HEX
    ),

    value_constructor: $ => seq(
        field(F_NAME, $.identifier_reference),
        parameters(
            field(F_VALUE, $.simple_value)
        )
    ),

    mapping_value: $ => seq(
        field(F_DOMAIN, $.simple_value),
        prec.right(
            seq(
                $._type_op_has_type,
                field(F_RANGE, $.value)
            )
        ),
    ),

    sequence_of_values: $ => seq(
        optional($._sequence_value_constraints),
        choice(
            field(F_EMPTY, $.value_empty_sequence),
            sequence_of_many(
                field(
                    F_ELEMENT,
                    $._sequence_member
                )
            )
        )
    ),

    _sequence_member: $ => choice(
        $.simple_value,
        $.value_constructor,
        $.mapping_value,
        $.identifier_reference
    ),

    _sequence_value_constraints: $ => restriction(
        choice(
            seq(
                field(F_ORDERING, $.sequence_ordering),
                optional_field(F_UNIQUENESS, $.sequence_uniqueness)
            ),
            seq(
                optional_field(F_ORDERING, $.sequence_ordering),
                field(F_UNIQUENESS, $.sequence_uniqueness)
            )
        )
    ),

    value_empty_sequence: $ => VALUE_EMPTY,

    //
    // NOTE: the member list lives in `RW_BUILTIN_TYPES` (see `grammar/constants.js`) so that
    // this rule and the `reserved('builtin_types', ...)` word-set stay in sync.
    //
    builtin_types: $ => choice(...RW_BUILTIN_TYPES),

    _type_op_has_type: $ => choice(
        OP_TY_HAS_TYPE,
        OP_TY_HAS_TYPE_ALT
    ),

    _type_op_rdf_has_type: $ => choice(
        KW_RDF_A,
        KW_RDF_TYPE
    ),

    _type_op_type_restriction: $ => choice(
        OP_TY_RESTRICT,
        OP_TY_RESTRICT_ALT
    ),

    type_op_combiner: $ => OP_TY_COMBINES,

    // -----------------------------------------------------------------------------------------
    // Comments -- Elisp conventions
    // -----------------------------------------------------------------------------------------

    line_comment: $ => choice(
        $.comment_aligned,
        $.comment_local,
        $.comment_page
    ),

    // These will be indented with their surrounding content.
    comment_aligned: $ => token(
        prec(
            0,
            /;[^;].*/
        )
    ),

    // No indentation will be applied to these.
    comment_local: $ => token(
        prec(
            0,
            /;;[^;].*/
        )
    ),

    // These will be force-placed on column-0.
    comment_page: $ => token(
        prec(
            0,
            /;;;.*/
        )
    ),

    // -----------------------------------------------------------------------------------------
    // The wildcard `_` is shared by structure's mixin clauses (`with _`) and behavior's type
    // class restriction arguments, so it lives here rather than in either single module.
    // -----------------------------------------------------------------------------------------

    wildcard: $ => WILDCARD,
};
