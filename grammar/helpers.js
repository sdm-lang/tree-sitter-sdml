// =================================================================================================
// Small combinator helpers used to build rule bodies.
//
// These rely on the tree-sitter DSL globals (seq, choice, field, optional, token, repeat, repeat1,
// prec, ...) which the tree-sitter CLI injects before evaluating grammar.js (and anything it
// requires) -- they are intentionally NOT imported here.
// =================================================================================================

const {
    F_BODY, F_NAME, KW_END, KW_IS, KW_OF,
    P_PARAMS_END, P_PARAMS_START, P_RESTRICT_END, P_RESTRICT_START, P_SEQ_END, P_SEQ_START
} = require('./constants');

function optional_field(name, rule) {
    return optional(field(name, rule));
}

function kw_field(keyword, name, rule) {
    return kw_rule(keyword, field(name, rule));
}

function kw_rule(keyword, rule) {
    return seq(keyword, rule);
}

function _bracketed(start, rule, end) {
    return seq(start, rule, end);
}

function parameters(rule) {
    return _bracketed(P_PARAMS_START, rule, P_PARAMS_END);
}

function expression(rule) {
    return _bracketed(P_PARAMS_START, rule, P_PARAMS_END);
}

function sequence_of(rule) {
    return _bracketed(P_SEQ_START, rule, P_SEQ_END);
}

function sequence_of_many(rule) {
    return sequence_of(repeat(rule));
}

function sequence_of_many1(rule) {
    return sequence_of(repeat1(rule));
}

function restriction(rule) {
    return _bracketed(P_RESTRICT_START, rule, P_RESTRICT_END);
}

function definition_with($, keyword, header, body) {
    return kw_rule(
        keyword,
        seq(
            field(F_NAME, $.identifier),
            header,
            optional_field(F_BODY, body)
        )
    );
}

function _block(start, rule) {
    return seq(start, rule, KW_END);
}

function is_block(rule) {
    return _block(KW_IS, rule);
}

function of_block(rule) {
    return _block(KW_OF, rule);
}

function is_body_with_annotations($, content) {
    return is_block(
        seq(
            repeat($.annotation),
            content
        )
    );
}

function of_body_with_annotations($, content) {
    return of_block(
        seq(
            repeat($.annotation),
            content
        )
    );
}
module.exports = {
    optional_field, kw_field, kw_rule, parameters, expression, sequence_of, sequence_of_many,
    sequence_of_many1, restriction, definition_with, is_block, of_block,
    is_body_with_annotations, of_body_with_annotations
};
