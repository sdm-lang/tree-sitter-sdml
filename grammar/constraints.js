// =================================================================================================
// Constraints sub-language
//
// Annotations, informal/formal constraints, constraint sentences,
// terms, quantifiers, and the operators (equality, inequality, logical, set,
// arithmetic) used to build them.
// =================================================================================================

const {
    CONTROLLED_LANG_TAG, F_ARGUMENT, F_BINDING, F_BODY, F_ELEMENT, F_EMPTY, F_FUNCTION,
    F_LANGUAGE, F_LHS, F_NAME, F_OPERATOR, F_PREDICATE, F_QUANTIFIER, F_RANGE, F_RELATION,
    F_RHS, F_SOURCE, F_SUBJECT, F_VALUE, F_VARIABLE, KW_ARITH_MODULO, KW_ASSERT,
    KW_BICONDITIONAL, KW_END, KW_EVENT, KW_EXISTENTIAL, KW_EXISTENTIAL_1, KW_FOR,
    KW_IMPLICATION, KW_LOGICAL_AND, KW_LOGICAL_OR, KW_LOGICAL_XOR, KW_NEGATION, KW_SELF,
    KW_SET_COMPLEMENT, KW_SET_DIFFERENCE, KW_SET_DISUNION, KW_SET_INTERSECTION,
    KW_SET_MEMBERSHIP, KW_SET_PRODUCT, KW_SET_SUBSET, KW_SET_SUBSETEQ, KW_SET_SUPSET,
    KW_SET_SUPSETEQ, KW_SET_UNION, KW_UNIVERSAL, KW_WITH, OP_ARITH_ADD, OP_ARITH_DIVIDE,
    OP_ARITH_DIVIDE_ALT, OP_ARITH_MODULO, OP_ARITH_MULTIPLY, OP_ARITH_MULTIPLY_ALT,
    OP_ARITH_SUBTRACT, OP_ASSIGNMENT, OP_BICONDITIONAL, OP_BICONDITIONAL_ALT, OP_EQUATION,
    OP_EXISTENTIAL_1_ALT, OP_EXISTENTIAL_ALT, OP_IMPLICATION, OP_IMPLICATION_ALT, OP_INEQUAL_GT,
    OP_INEQUAL_GTEQ, OP_INEQUAL_GTEQ_ALT, OP_INEQUAL_LT, OP_INEQUAL_LTEQ, OP_INEQUAL_LTEQ_ALT,
    OP_INEQUAL_NE, OP_INEQUAL_NE_ALT, OP_LOGICAL_AND_ALT, OP_LOGICAL_OR_ALT, OP_LOGICAL_XOR_ALT,
    OP_NEGATION_ALT, OP_NEG_EXISTENTIAL_ALT, OP_SET_COMPLEMENT_ALT, OP_SET_DIFFERENCE_ALT,
    OP_SET_DISUNION_ALT, OP_SET_INTERSECTION_ALT, OP_SET_MEMBERSHIP_ALT,
    OP_SET_NOT_MEMBERSHIP_ALT, OP_SET_PRODUCT_ALT, OP_SET_SUBSETEQ_ALT, OP_SET_SUBSET_ALT,
    OP_SET_SUPSETEQ_ALT, OP_SET_SUPSET_ALT, OP_SET_UNION_ALT, OP_UNIVERSAL_ALT, P_ANNOTATE_PRE,
    P_QSENTENCE_SEP, P_SEQ_BUILD_END, P_SEQ_BUILD_SEP, P_SEQ_BUILD_START, OP_EQUIVALENCE,
    OP_NEG_EQUIVALENCE, OP_STRICT_EQUIVALENCE
} = require('./constants');
const {
    expression, is_block, kw_rule, optional_field, parameters, sequence_of_many
} = require('./helpers');

module.exports = {
    annotation: $ => choice(
        $.annotation_property,
        $.constraint,
    ),

    annotation_property: $ => seq(
        token(P_ANNOTATE_PRE),
        field(F_NAME, $.identifier_reference),
        OP_ASSIGNMENT,
        field(F_VALUE, $.value)
    ),

    constraint: $ => kw_rule(
        KW_ASSERT,
        seq(
            field(F_NAME, $.identifier),
            field(
                F_BODY,
                choice(
                    $.informal_constraint,
                    reserved('formal_constraint', $.formal_constraint),
                )
            )
        )
    ),

    annotation_only_body: $ => is_block(
        repeat1($.annotation)
    ),

    informal_constraint: $ => kw_rule(
        OP_ASSIGNMENT,
        seq(
            field(F_VALUE, $.quoted_string),
            optional_field(F_LANGUAGE, $.controlled_language_tag)
        )
    ),

    controlled_language_tag: $ => token.immediate(
        prec(1, CONTROLLED_LANG_TAG)
    ),

    formal_constraint: $ => is_block(field(F_BODY, $.constraint_sentence)),

    constraint_sentence: $ => choice(
        prec(6, $.simple_sentence),
        prec(5, $.boolean_sentence),
        prec(4, $.expression_sentence),
        prec(3, $.quantified_sentence),
        prec(2, $.sentence_with_environment),
        prec(1, expression($.constraint_sentence))
    ),

    simple_sentence: $ => choice(
        $.atomic_sentence,
        $.equation,
        $.inequation,
        $.equivalence,
    ),

    atomic_sentence: $ => seq(
        field(F_PREDICATE, $.term),
        $._actual_arguments
    ),

    _actual_arguments: $ => parameters(
        repeat(field(F_ARGUMENT, $.term))

    ),

    equation: $ => seq(
        field(F_LHS, $.term),
        $.op_equality,
        field(F_RHS, $.term),
    ),

    inequation: $ => seq(
        field(F_LHS, $.term),
        field(F_RELATION, $.inequality_relation),
        field(F_RHS, $.term),
    ),

    equivalence: $ => seq(
        field(F_LHS, $.term),
        field(F_RELATION, $.equivalence_relation),
        field(F_RHS, $.term),
    ),

    boolean_sentence: $ => choice(
        $.unary_boolean_sentence,
        $.binary_boolean_sentence
    ),

    unary_boolean_sentence: $ => prec.right(
        2,
        seq(
            field(F_OPERATOR, $.logical_op_negation),
            field(F_RHS, $.constraint_sentence),
        )
    ),

    binary_boolean_sentence: $ => prec.left(
        1,
        seq(
            field(F_LHS, $.constraint_sentence), // antecedent
            field(F_OPERATOR, $.logical_connective),
            field(F_RHS, $.constraint_sentence)  // consequent
        )
    ),

    expression_sentence: $ => choice(
        $.set_expression_sentence,
        $.arithmetic_expression_sentence
    ),

    set_expression_sentence: $ => seq(
        field(F_LHS, $.term),
        field(F_OPERATOR, $.set_operator),
        field(F_RHS, $.term),
    ),

    arithmetic_expression_sentence: $ => seq(
        field(F_LHS, $.term),
        field(F_OPERATOR, $.math_operator),
        field(F_RHS, $.term)
    ),

    quantified_sentence: $ => seq(
        field(F_BINDING, $.quantified_variable_binding),
        P_QSENTENCE_SEP,
        field(F_BODY, $.constraint_sentence)
    ),

    quantified_variable_binding: $ => seq(
        field(F_QUANTIFIER, $.logical_quantifier),
        field(F_BINDING, $.quantified_variable),
    ),

    quantified_variable: $ => prec.right(
        2,
        seq(
            field(F_VARIABLE, $.variable),
            $.set_membership,
            field(F_SOURCE, $.term)
        )
    ),

    variable: $ => seq(
        field(F_NAME, $.identifier),
        optional(
            seq(
                $._type_op_has_type,
                field(F_RANGE, $.identifier_reference)
            )
        )
    ),

    term: $ => choice(
        $.sequence_builder,
        $.functional_term,
        $.function_composition,
        $.identifier_reference,
        $.reserved_self,
        $.reserved_event,
        $.predicate_value
    ),

    functional_term: $ => prec.right(
        3,
        seq(
            field(F_FUNCTION, $.term),
            $._actual_arguments
        )
    ),

    function_composition: $ => prec.right(
        2,
        seq(
            field(
                F_SUBJECT,
                choice(
                    $.reserved_self,
                    $.reserved_event,
                    $.identifier,
                )
            ),
            repeat1(
                seq(
                    $._function_op_composition,
                    field(F_NAME, $.identifier)
                )
            )
        )
    ),

    predicate_value: $ => choice(
        $.simple_value,
        $.sequence_of_predicate_values,
    ),

    sequence_of_predicate_values: $ => seq(
        optional($._sequence_value_constraints),
        choice(
            field(F_EMPTY, $.value_empty_sequence),
            sequence_of_many(
                field(
                    F_ELEMENT,
                    $._predicate_sequence_member
                )
            )
        )
    ),

    _predicate_sequence_member: $ => choice(
        $.predicate_value,
        $.value_constructor,
        $.mapping_value,
        $.identifier_reference
    ),

    reserved_self: $ => KW_SELF,

    reserved_event: $ => KW_EVENT,

    sentence_with_environment: $ => seq(
        KW_WITH,
        repeat1($.keyword_function_def),
        KW_FOR,
        field(F_BODY, $.constraint_sentence),
        KW_END
    ),

    sequence_builder: $ => seq(
        // not the usual use of braces.
        P_SEQ_BUILD_START,
        repeat1(
            field(
                F_VARIABLE,
                $.variable
            )
        ),
        $.seq_builder_separator,
        field(F_BODY, $.quantified_sentence),
        P_SEQ_BUILD_END,
    ),

    op_equality: $ => OP_EQUATION,

    inequality_relation: $ => choice(
        $.op_inequality,
        $.op_less_than,
        $.op_greater_than,
        $.op_less_than_or_equal,
        $.op_greater_than_or_equal
    ),

    equivalence_relation: $ => choice(
        $.op_equivalence,
        $.op_negative_equivalence,
        $.op_strict_equivalence,
    ),

    op_equivalence: $ => OP_EQUIVALENCE,

    op_negative_equivalence: $ => OP_NEG_EQUIVALENCE,

    op_strict_equivalence: $ => OP_STRICT_EQUIVALENCE,

    op_inequality: $ => choice(
        OP_INEQUAL_NE,
        OP_INEQUAL_NE_ALT
    ),

    op_less_than: $ => choice(
        // note the choice is redundant BUT consistent with similar nodes.
        OP_INEQUAL_LT
    ),

    op_greater_than: $ => choice(
        // note the choice is redundant BUT consistent with similar nodes.
        OP_INEQUAL_GT
    ),

    op_less_than_or_equal: $ => choice(
        OP_INEQUAL_LTEQ,
        OP_INEQUAL_LTEQ_ALT
    ),

    op_greater_than_or_equal: $ => choice(
        OP_INEQUAL_GTEQ,
        OP_INEQUAL_GTEQ_ALT
    ),

    logical_op_negation: $ => choice(
        KW_NEGATION,
        OP_NEGATION_ALT
    ),

    logical_connective: $ => choice(
        $.logical_conjunction,
        $.logical_disjunction,
        $.logical_exclusive_disjunction,
        $.logical_implication,
        $.logical_biconditional
    ),

    logical_conjunction: $ => choice(
        KW_LOGICAL_AND,
        OP_LOGICAL_AND_ALT
    ),

    logical_disjunction: $ => choice(
        KW_LOGICAL_OR,
        OP_LOGICAL_OR_ALT
    ),

    logical_exclusive_disjunction: $ => choice(
        KW_LOGICAL_XOR,
        OP_LOGICAL_XOR_ALT
    ),

    logical_implication: $ => choice(
        KW_IMPLICATION,
        OP_IMPLICATION,
        OP_IMPLICATION_ALT
    ),

    logical_biconditional: $ => choice(
        KW_BICONDITIONAL,
        OP_BICONDITIONAL,
        OP_BICONDITIONAL_ALT
    ),

    logical_quantifier: $ => choice(
        $.logical_quantifier_universal,
        $.logical_quantifier_existential,
        $.logical_quantifier_existential_one,
        $.logical_quantifier_neg_existential
    ),

    logical_quantifier_universal: $ => choice(
        KW_UNIVERSAL,
        OP_UNIVERSAL_ALT
    ),

    logical_quantifier_existential: $ => choice(
        KW_EXISTENTIAL,
        OP_EXISTENTIAL_ALT
    ),

    logical_quantifier_existential_one: $ => choice(
        KW_EXISTENTIAL_1,
        OP_EXISTENTIAL_1_ALT
    ),

    logical_quantifier_neg_existential: $ => choice(
        // note the choice is redundant BUT consistent with similar nodes.
        OP_NEG_EXISTENTIAL_ALT
    ),

    set_operator: $ => choice(
        $.set_op_union,
        $.set_op_disjoint_union,
        $.set_op_intersection,
        $.set_op_difference,
        $.set_op_subset,
        $.set_op_subset_or_equal,
        $.set_op_supset,
        $.set_op_supset_or_equal,
        $.set_op_complement,
        $.set_op_product,
        $.set_membership
    ),

    set_op_union: $ => choice(
        KW_SET_UNION,
        OP_SET_UNION_ALT
    ),

    set_op_disjoint_union: $ => choice(
        KW_SET_DISUNION,
        OP_SET_DISUNION_ALT
    ),

    set_op_intersection: $ => choice(
        KW_SET_INTERSECTION,
        OP_SET_INTERSECTION_ALT
    ),

    set_op_difference: $ => choice(
        KW_SET_DIFFERENCE,
        OP_SET_DIFFERENCE_ALT
    ),

    set_op_subset: $ => choice(
        KW_SET_SUBSET,
        OP_SET_SUBSET_ALT
    ),

    set_op_subset_or_equal: $ => choice(
        KW_SET_SUBSETEQ,
        OP_SET_SUBSETEQ_ALT
    ),

    set_op_supset: $ => choice(
        KW_SET_SUPSET,
        OP_SET_SUPSET_ALT
    ),

    set_op_supset_or_equal: $ => choice(
        KW_SET_SUPSETEQ,
        OP_SET_SUPSETEQ_ALT
    ),

    set_op_complement: $ => choice(
        KW_SET_COMPLEMENT,
        OP_SET_COMPLEMENT_ALT
    ),

    set_op_product: $ => choice(
        KW_SET_PRODUCT,
        OP_SET_PRODUCT_ALT
    ),

    set_membership: $ => choice(
        $.set_op_is_member,
        $.set_op_is_not_member
    ),

    set_op_is_member: $ => choice(
        KW_SET_MEMBERSHIP,
        OP_SET_MEMBERSHIP_ALT
    ),

    set_op_is_not_member: $ => choice(
        seq(
            $.logical_op_negation,
            $.set_op_is_member
        ),
        OP_SET_NOT_MEMBERSHIP_ALT
    ),

    seq_builder_separator: $ => P_SEQ_BUILD_SEP,

    math_operator: $ => choice(
        $.math_op_multiply,
        $.math_op_divide,
        $.math_op_modulo,
        $.math_op_add,
        $.math_op_subtract
    ),

    math_op_multiply: $ => choice(
        OP_ARITH_MULTIPLY,
        OP_ARITH_MULTIPLY_ALT
    ),

    math_op_divide: $ => choice(
        OP_ARITH_DIVIDE,
        OP_ARITH_DIVIDE_ALT
    ),

    math_op_modulo: $ => choice(
        KW_ARITH_MODULO,
        OP_ARITH_MODULO
    ),

    math_op_add: $ => OP_ARITH_ADD,

    math_op_subtract: $ => OP_ARITH_SUBTRACT,
};
