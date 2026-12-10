// =================================================================================================
// Structure sub-language: Definitions (datatype, entity, enum, event, property, rdf,
// structure, union) and from/mixin clauses
//
// NOTE: dimension and type-class definitions conceptually belong with metrics and behavior
// respectively (see `metrics.js` and `behavior.js`), which is where they now live. This file
// still owns `from_definition_clause` and `mixin_*` since those are shared by every definition
// kind -- `metrics.js` and `behavior.js` reference them across the module split, the same way
// this file's `mixin_with_members` references `wildcard` from `common.js`.
// =================================================================================================

const {
    F_BASE, F_FACET, F_FROM, F_IDENTITY, F_IS_FIXED, F_MEMBER, F_OPAQUE, F_RESTRICTION, F_TYPE,
    F_VALUE, F_WILDCARD, KWF_EXPLICIT_TIMEZONE, KWF_FIXED, KWF_FRACTION_DIGITS, KWF_LENGTH,
    KWF_MAX_EXCLUSIVE, KWF_MAX_INCLUSIVE, KWF_MAX_LENGTH, KWF_MIN_EXCLUSIVE, KWF_MIN_INCLUSIVE,
    KWF_MIN_LENGTH, KWF_PATTERN, KWF_TOTAL_DIGITS, KWF_TZ_OPTIONAL, KWF_TZ_PROHIBITED,
    KWF_TZ_REQUIRED, KW_DATATYPE, KW_ENTITY, KW_ENUM, KW_EVENT, KW_FROM, KW_OPAQUE, KW_PROPERTY,
    KW_RDF, KW_SOURCE, KW_STRUCTURE, KW_UNION, KW_WITH, KW_WITHOUT, OP_ASSIGNMENT
} = require('./constants');
const {
    definition_with, is_body_with_annotations, kw_rule, of_body_with_annotations,
    optional_field, restriction, sequence_of, sequence_of_many1
} = require('./helpers');

module.exports = {
    definition: $ => choice(
        reserved('datatype_def', $.datatype_def),
        reserved('dimension_def', $.dimension_def),
        reserved('entity_def', $.entity_def),
        reserved('enum_def', $.enum_def),
        reserved('event_def', $.event_def),
        $.metric_def,
        reserved('metric_group_def', $.metric_group_def),
        $.property_def,
        reserved('rdf_def', $.rdf_def),
        reserved('structure_def', $.structure_def),
        reserved('type_class_def', $.type_class_def),
        reserved('union_def', $.union_def)
    ),

    from_definition_clause: $ => kw_rule(
        //
        // WFR: The type of the definition identified by field `from` *must* by the same kind as
        //      the kind of the parent definition.
        //
        KW_FROM,
        $.mixin_clause
    ),

    mixin_clause: $ => seq(
        field(F_FROM, $.identifier_reference),
        $._mixin_member_choice,
    ),

    mixin_optional_clause: $ => seq(
        field(F_FROM, $.identifier_reference),
        optional($._mixin_member_choice),
    ),

    _mixin_member_choice: $ => choice(
        $.mixin_with_members,
        $.mixin_without_members
    ),

    mixin_with_members: $ => kw_rule(
        KW_WITH,
        choice(
            field(F_WILDCARD, $.wildcard),
            $._mixin_member_or_sequence
        )
    ),

    mixin_without_members: $ => kw_rule(
        KW_WITHOUT,
        $._mixin_member_or_sequence
    ),

    _mixin_member_or_sequence: $ => choice(
        //
        // WFR:unique_sequence `member: (_)
        // WFR: all identifiers *must* name members of the selected definition.
        //
        field(F_MEMBER, $.mixin_member),
        sequence_of_many1(field(F_MEMBER, $.mixin_member))
    ),

    mixin_member: $ => seq(
        field(F_MEMBER, $.identifier),
        optional($.rename_as_clause)
    ),

    datatype_def: $ => definition_with($,
        KW_DATATYPE,
        $._datatype_derivation,
        $.annotation_only_body
    ),

    opaque: $ => KW_OPAQUE,

    _datatype_derivation: $ => seq(
        $._type_op_type_restriction,
        optional_field(F_OPAQUE, $.opaque),
        field(F_BASE, $.datatype_base_type_reference),
        //
        // WFR: restrictions should match the root base type of this datatype.
        //
        optional_field(F_RESTRICTION, $.datatype_type_restrictions)
    ),

    datatype_base_type_reference: $ => choice(
        //
        // WFR: Any type identified by either rule *must* itself be a datatype.
        //
        $.identifier_reference,
        reserved('builtin_types', $.builtin_types)
    ),

    datatype_type_restrictions: $ => restriction(
        repeat1($.restriction_facet),
    ),

    //
    // WFR: cannot set a facet if it's parent has set `fixed` as true.
    //
    restriction_facet: $ => choice(
        reserved('length_restriction_facet', $.length_restriction_facet),
        reserved('digit_restriction_facet', $.digit_restriction_facet),
        reserved('value_restriction_facet', $.value_restriction_facet),
        reserved('tz_restriction_facet', $.tz_restriction_facet),
        reserved('pattern_restriction_facet', $.pattern_restriction_facet)
    ),

    length_restriction_facet: $ => seq(
        field(
            F_FACET,
            choice(
                KWF_LENGTH,
                KWF_MAX_LENGTH,
                KWF_MIN_LENGTH
            )
        ),
        OP_ASSIGNMENT,
        optional_field(F_IS_FIXED, $.kw_is_fixed),
        field(F_VALUE, $.unsigned)
    ),

    digit_restriction_facet: $ => seq(
        field(
            F_FACET,
            choice(
                KWF_FRACTION_DIGITS,
                KWF_TOTAL_DIGITS
            )
        ),
        OP_ASSIGNMENT,
        optional_field(F_IS_FIXED, $.kw_is_fixed),
        field(F_VALUE, $.unsigned)
    ),

    value_restriction_facet: $ => seq(
        field(
            F_FACET,
            choice(
                KWF_MAX_EXCLUSIVE,
                KWF_MIN_EXCLUSIVE,
                KWF_MAX_INCLUSIVE,
                KWF_MIN_INCLUSIVE
            )
        ),
        OP_ASSIGNMENT,
        optional_field(F_IS_FIXED, $.kw_is_fixed),
        field(F_VALUE, $.restriction_value)
    ),

    restriction_value: $ => choice(
        //
        // WFR: ensure value matches datatype
        //
        $.simple_value,
        $.value_constructor
    ),

    tz_restriction_facet: $ => seq(
        KWF_EXPLICIT_TIMEZONE,
        OP_ASSIGNMENT,
        optional_field(F_IS_FIXED, $.kw_is_fixed),
        field(F_VALUE, $.tz_restriction_value)
    ),

    tz_restriction_value: $ => choice(
        KWF_TZ_REQUIRED,
        KWF_TZ_PROHIBITED,
        KWF_TZ_OPTIONAL
    ),

    pattern_restriction_facet: $ => seq(
        KWF_PATTERN,
        OP_ASSIGNMENT,
        field(
            F_VALUE,
            choice(
                //
                // WFR:unique_sequence
                // WFR: each string *must* contain a valid regular expression.
                //
                $.quoted_string,
                sequence_of(repeat1($.quoted_string)),
            )
        )
    ),

    kw_is_fixed: $ => KWF_FIXED,

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Dimension
    // -----------------------------------------------------------------------------------------

    source_entity: $ => kw_rule(
        KW_SOURCE,
        $.mixin_optional_clause
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Entity
    // -----------------------------------------------------------------------------------------

    entity_def: $ => definition_with(
        $,
        KW_ENTITY,
        optional_field(F_FROM, $.from_definition_clause),
        reserved('entity_body', $.entity_body)
    ),

    entity_body: $ => is_body_with_annotations($,
        seq(
            field(F_IDENTITY, $.entity_identity),
            repeat($.member)
        )
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Enum
    // -----------------------------------------------------------------------------------------

    enum_def: $ => definition_with(
        $,
        KW_ENUM,
        optional_field(F_FROM, $.from_definition_clause),
        $.enum_body
    ),

    enum_body: $ => of_body_with_annotations($,
        repeat($.value_variant)
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Event
    // -----------------------------------------------------------------------------------------

    event_def: $ => definition_with(
        $,
        KW_EVENT,
        optional_field(F_FROM, $.from_definition_clause),
        reserved('event_body', $.event_body)
    ),

    event_body: $ => is_body_with_annotations($,
        seq(
            field(F_IDENTITY, $.source_entity),
            repeat($.member)
        )
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Property
    // -----------------------------------------------------------------------------------------

    property_def: $ => seq(
        KW_PROPERTY,
        field(
            F_MEMBER,
            choice(
                $.annotation_member_def,
                $.member_def
            )
        )
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ RDF
    // -----------------------------------------------------------------------------------------

    rdf_def: $ => definition_with(
        $,
        KW_RDF,
        optional($.rdf_types),
        $.annotation_only_body
    ),

    rdf_types: $ => seq(
        $._type_op_rdf_has_type,
        choice(
            field(F_TYPE, $.identifier_reference),
            sequence_of_many1(
                field(F_TYPE, $.identifier_reference)
            )
        )
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Structure
    // -----------------------------------------------------------------------------------------

    structure_def: $ => definition_with(
        $,
        KW_STRUCTURE,
        optional_field(F_FROM, $.from_definition_clause),
        reserved('structure_body', $.structure_body)
    ),

    structure_body: $ => is_body_with_annotations($,
        repeat($.member)
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Type Class
    // -----------------------------------------------------------------------------------------

    union_def: $ => definition_with(
        $,
        KW_UNION,
        optional_field(F_FROM, $.from_definition_clause),
        reserved('union_body', $.union_body)
    ),

    union_body: $ => of_body_with_annotations(
        $, repeat($.type_variant)
    ),
};
