// =================================================================================================
// Structure sub-language ❱ Members, type expressions, and cardinality
// =================================================================================================

const {
    F_BODY, F_CARDINALITY, F_DOMAIN, F_IDENTITY, F_MAX, F_MIN, F_NAME, F_ORDERING, F_PROPERTY,
    F_RANGE, F_TARGET, F_UNIQUENESS, KW_IDENTITY, KW_NONUNIQUE, KW_ORDERED, KW_REF, KW_UNIQUE,
    KW_UNKNOWN, KW_UNORDERED, OP_RANGE, P_ANNOTATE_PRE
} = require('./constants');
const {
    kw_field, optional_field, parameters, restriction
} = require('./helpers');

module.exports = {
    entity_identity: $ => kw_field(KW_IDENTITY, F_IDENTITY, $.member),

    member: $ => choice(
        $.member_def,
        $.property_ref,
    ),

    member_def: $ => seq(
        field(F_NAME, $.identifier),
        $._type_expression,
        optional_field(F_BODY, $.annotation_only_body)
    ),

    annotation_member_def: $ => seq(
        token(P_ANNOTATE_PRE),
        $.member_def
    ),

    //
    // WFR: definition identified by this reference *must* be a property definition.
    //
    property_ref: $ => kw_field(KW_REF, F_PROPERTY, $.identifier_reference),

    _type_expression: $ => seq(
        $._type_op_has_type,
        optional_field(F_CARDINALITY, $.cardinality_expression),
        field(F_TARGET, $.type_reference)
    ),

    type_reference: $ => choice(
        $.unknown_type,
        $.identifier_reference,
        reserved('builtin_types', $.builtin_types),
        $.mapping_type
    ),

    unknown_type: $ => KW_UNKNOWN,

    mapping_type: $ => parameters(
        seq(
            field(F_DOMAIN, $.type_reference),
            prec.right(
                seq(
                    $._type_op_has_type,
                    field(F_RANGE, $.type_reference)
                )
            )
        )
    ),

    cardinality_expression: $ => restriction(
        seq(
            optional_field(F_ORDERING, $.sequence_ordering),
            optional_field(F_UNIQUENESS, $.sequence_uniqueness),
            $._cardinality_inner
        )
    ),

    cardinality_reference_expression: $ => restriction(
        seq(
            optional_field(F_ORDERING, $.sequence_ordering),
            optional_field(F_UNIQUENESS, $.sequence_uniqueness),
            optional($._cardinality_inner)
        )
    ),

    _cardinality_inner: $ => seq(
        field(F_MIN, $.unsigned),
        optional_field(F_RANGE, $.cardinality_range)
    ),

    sequence_ordering: $ => choice(
        KW_ORDERED,
        KW_UNORDERED
    ),

    sequence_uniqueness: $ => choice(
        KW_UNIQUE,
        KW_NONUNIQUE
    ),

    cardinality_range: $ => seq(
        OP_RANGE,
        field(F_MAX, optional($.unsigned))
    ),

    value_variant: $ => seq(
        field(F_NAME, $.identifier),
        optional_field(F_BODY, $.annotation_only_body)
    ),

    type_variant: $ => seq(
        field(F_NAME, $.identifier_reference),
        optional($.rename_as_clause),
        optional_field(F_BODY, $.annotation_only_body)
    ),
};
