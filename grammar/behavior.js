// =================================================================================================
// Behavior sub-language
//
// Function/method definitions shared by type class bodies and constraint environments
// (`with def ... for ...`), plus type class definitions themselves -- a type class is
// fundamentally a named bundle of method signatures.
// =================================================================================================

const {
    F_ARGUMENT, F_BODY, F_CARDINALITY, F_CLASS, F_FROM, F_FUNCTION, F_NAME, F_PARAMETER,
    F_SIGNATURE, F_TARGET, KW_CLASS, KW_DEF, OP_FN_COMPOSITION, OP_FN_COMPOSITION_ALT,
    OP_FN_DEFINITION, OP_FN_DEFINITION_ALT
} = require('./constants');
const {
    definition_with, is_body_with_annotations, kw_rule, optional_field, parameters
} = require('./helpers');

module.exports = {
    keyword_function_def: $ => kw_rule(
        KW_DEF,
        $.function_def
    ),

    function_def: $ => seq(
        field(F_SIGNATURE, $.function_signature),
        optional_field(F_BODY, $.function_body),
        optional($.annotation_only_body)
    ),

    function_signature: $ => seq(
        field(F_NAME, $.identifier),
        optional(
            parameters(
                repeat1(field(F_PARAMETER, $.function_parameter))
            )
        ),
        $._function_type
    ),

    function_parameter: $ => seq(
        field(F_NAME, $.identifier),
        $._function_type
    ),

    _function_type: $ => seq(
        $._type_op_has_type,
        optional_field(F_CARDINALITY, $.cardinality_reference_expression),
        field(F_TARGET, $.function_type_reference)
    ),

    function_type_reference: $ => choice(
        $.identifier_reference,
        reserved('builtin_types', $.builtin_types),
        $.mapping_type
    ),

    function_body: $ => seq(
        $._function_op_by_definition,
        field(
            F_BODY,
            choice(
                prec(10, reserved('function_body', $.constraint_sentence)),
                prec(1, $.term)
            )
        )
    ),

    _function_op_composition: $ => choice(
        token.immediate(OP_FN_COMPOSITION),
        token.immediate(OP_FN_COMPOSITION_ALT)
    ),

    _function_op_by_definition: $ => choice(
        OP_FN_DEFINITION,
        OP_FN_DEFINITION_ALT
    ),

    // -----------------------------------------------------------------------------------------
    // Behavior sub-language ❱ Type Class
    //
    // Moved from the structure sub-language: a type class is primarily a bundle of method
    // signatures (`keyword_function_def` / `function_def`, defined above), so it lives with
    // behavior even though `from_definition_clause` is shared with `structure`.
    // -----------------------------------------------------------------------------------------

    type_class_def: $ => definition_with(
        $,
        KW_CLASS,
        seq(
            optional($._class_type_parameters),
            optional_field(F_FROM, $.from_definition_clause)
        ),
        reserved('type_class_body', $.type_class_body)
    ),

    type_class_body: $ => is_body_with_annotations($,
        repeat(field(F_FUNCTION, $.keyword_function_def))
    ),

    // -----------------------------------------------------------------------------------------
    // Behavior sub-language ❱ Type Class ❱ Type Parameters
    // -----------------------------------------------------------------------------------------

    _class_type_parameters: $ => parameters(
        repeat1(field(F_PARAMETER, $.type_parameter))
    ),

    type_parameter: $ => seq(
        field(F_NAME, $.identifier),
        optional(
            seq(
                $._type_parameter_restrictions
            )
        )
    ),

    _type_parameter_restrictions: $ => seq(
        $._type_op_type_restriction,
        $.type_parameter_restriction,
        repeat(
            seq(
                $.type_op_combiner,
                $.type_parameter_restriction,
            )
        )
    ),

    type_parameter_restriction: $ => seq(
        optional_field(F_CARDINALITY, $.cardinality_reference_expression),
        field(F_CLASS, $.identifier_reference),
        // Actual arguments to match the parameters for the class 'class'.
        optional(
            parameters(
                repeat1(
                    field(F_ARGUMENT, $.type_restriction_argument)
                )
            )
        )
    ),

    type_restriction_argument: $ => choice(
        $.identifier,
        $.wildcard
    ),
};
