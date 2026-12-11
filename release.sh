#!/usr/bin/env bash

E_INVARG=1
E_PREREQ=2
E_VERNUM=3
E_GITCMD=4
E_PUBBND=5

PUBLISHED=
NEW_VERSION=

function fetch_latest_crate_version() {
    PUBLISHED="$(cargo search tree-sitter-sdml 2>/dev/null | head -n 1 | cut -d' ' -f 3 | sed s/\"//g)"
    if [[ $? -ne 0 ]]; then
        echo "Error: call to cargo to determine current latest published crate failed."
        exit E_PREREQ
    fi
}

function calculate_new_version() {
    local version_hint="$1"

    local -a published_parts
    IFS='.' read -r -a published_parts <<< "${PUBLISHED}"
    local part_count="${#published_parts[@]}"

    # CASE: explicitly increment the patch number only.
    if [[ "${version_hint}" == "" || "${version_hint}" == "patch" && ${part_count} -eq 3 ]]; then 
        published_parts[2]="$((published_parts[2] + 1))"
    # CASE: explicitly increment the minor number only.
     elif [[ "${version_hint}" == "minor" && ${part_count} -ge 2 ]]; then 
        published_parts[1]="$((published_parts[1] + 1))"
        published_parts[2]="0"
    # CASE: explicitly increment the major number only.
     elif [[ "${version_hint}" == "major" ]]; then 
        published_parts[0]="$((published_parts[0] + 1))"
        published_parts[1]="0"
        published_parts[2]="0"
    # CASE: explicitly add a pre-release identifier, and optional build identifier.
     elif [[ "${version_hint}" =~ ^-((0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*)(\.(0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*))*)(\+([0-9a-zA-Z-]+(\.[0-9a-zA-Z-]+)*))?$ ]]; then
        published_parts[2]="${published_parts[2]}${version_hint}"
    # CASE: explicitly add a build identifier.
     elif [[ "${version_hint}" =~ ^\+([0-9a-zA-Z-]+(\.[0-9a-zA-Z-]+)*)$ ]]; then
        published_parts[2]="${published_parts[2]}${version_hint}"
    # CASE: explicitly set the version number/identifier.
     elif [[ "${version_hint}" =~ ^((0|[1-9][0-9]*)\.)?((0|[1-9][0-9]*)\.)?(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*)(\.(0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*))*))?(\+([0-9a-zA-Z-]+(\.[0-9a-zA-Z-]+)*))?$ ]]; then
        local hint_no_label="${version_hint%%-*}"
        local hint_label="${version_hint#*-}"
        local -a hint_parts
        IFS='.' read -r -a hint_parts <<< "${hint_no_label}"
        local part_count="${#hint_parts[@]}"

        echo "now: ${hint_parts[@]}, ${#hint_parts[@]}"

        case "${#hint_parts[@]}" in
            1)
                # CASE patch number, with or without labels
                published_parts[2]="${version_hint}"
                ;;
            2)
                # CASE minor and patch number, with or without labels
                published_parts[1]="${hint_parts[0]}"
                hint_parts=("${hint_parts[@]:1}")
                published_parts[2]=$(IFS='.' ; echo "${hint_parts[*]}")
                ;;
            3)
                # CASE major, minor and patch number, with or without labels
                published_parts=("${hint_parts[@]}")
                ;;
            *)
        esac
        # 
    else
        echo "Error: invalid argument '${version_hint}'"
        echo "├─ Usage: release.sh ['major'|'minor'|'patch'|semver]"
        echo "├─ Help: 'major', 'minor', and 'patch' autoincrement the corresponding number"
        echo "├─     : semver format: (((Major.)?Minor.)?Patch)?(-PreReleaseId)?(+BuildId)?"
        echo "└─     : no specified argument defaults to autoincrement the patch number."
        exit E_INVARG
    fi
    NEW_VERSION=$(IFS='.' ; echo "${published_parts[*]}")
}

function ensure_tooling() {
    if ! command -v mise >/dev/null 2>&1; then
        echo "Error: mise is not installed, required to setup tool environment."
        exit E_PREREQ
    elif ! mise install ; then
        echo "Error: mise failed to install one or more required tools."
        exit E_PREREQ
    fi
}

function ensure_grammar_builds() {
    if ! make test_grammar; then
        echo "Error: grammar build/test failed."
        exit E_PREREQ
    fi
}

function ensure_rust_binding_builds() {
    if ! make test_rust; then
        echo "Error: Rust binding, including core library, build/test failed."
        exit E_PREREQ
    fi
}

function ensure_changes_listed() {
    if ! grep -E "" CHANGES.md ; then
        exit E_PREREQ
    fi
}

function update_version_numbers() {
    if toml 'version = "${NEW_VERSION}"' Cargo.toml > Cargo.toml-new; then
        cp Cargo.toml-new Cargo.toml
        rm Cargo.toml-new
        git add Cargo.toml
    else
        echo "Error: could not update Cargo.toml version number."
        exit E_VERNUM
    fi
    if toml 'version = "${NEW_VERSION}"' pyproject.toml > pyproject.toml-new; then
        cp pyproject.toml-new pyproject.toml
        rm pyproject.toml-new
        git add pyproject.toml
    else
        echo "Error: could not update pyproject.toml version number."
        exit E_VERNUM
    fi
    if jq '.version = "${NEW_VERSION}"' package.json > package.json-new; then
        cp package.json-new package.json
        rm package.json-new
        git add package.json
    else
        echo "Error: could not update package.json version number."
        exit E_VERNUM
    fi
    if jq '.metadata.version = "${NEW_VERSION}"' tree-sitter.json > tree-sitter.json-new; then
        cp tree-sitter.json-new tree-sitter.json
        rm tree-sitter.json-new
        git add tree-sitter.json
    else
        echo "Error: could not update tree-sitter.json version number."
        exit E_VERNUM
    fi
}

function commit_and_tag() {
    if ! git commit -m "build: prepare release ${NEW_RELEASE}" ; then
        exit E_GITCMD
    fi
    if ! git tag -a -m "Release version ${NEW_RELEASE}" "v${NEW_RELEASE}" ; then
        exit E_GITCMD
    fi
}

function publish_binding() {
    local language=$1
    if ! make "publish_${language}"; then
        echo "Error: publishing the ${language} binding failed."
        exit E_PUBBND
    fi
}

function push_to_upstream() {
    if ! git push --tags --atomic ; then
        exit E_GITCMD
    fi
}


if [[ "${1}" =~ ^-h|--help$ ]] ; then
    cat << EOF
Usage: ${0} [options] [version-spec]

VERSION SPEC

  The version spec denotes how the version is to be updated, if not specified the
  value 'patch' is assumed. The following are allows values, note that those that
  do not auto-increment compose as one might expect.

  'patch'       Auto-increment the patch component, removing any labels.
  'minor'       Auto-increment the minor component, setting patch to zero.
  'major'       Auto-increment the minor component, setting minor and patch to zero.
  <pp>          Replace the patch component.
  <mi>.<pp>     Replace the minor and patch component.
  +<id>         Append/replace build identifier.
  -<id>         Append/replace pre-release identifier.
  <ma>.<mi>.<pp>-<id>+<id>
                Set a complete version identifier with major, minor and patch numbers
                as well as pre-release and build identifiers.

OPTIONS

  -h --help     Show this help

FILES

  This tool updates version details in the files 'Cargo.toml', 'package.json',
  'pyproject.toml', and 'tree-sitter.json'. It also checks the file 'CHANGES.md'
  to ensure it has an entry for the new version.

ERRORS

  E_INVARG (1)  Invalid argument
  E_PREREQ (2)  Failing pre-requisite action
  E_VERNUM (3)  Failure to update version number in required file
  E_GITCMD (4)  Git command failed
  E_PUBBND (5)  Failed to publish binding
EOF
    exit 0
fi

fetch_latest_crate_version
echo "Latest published crate is ${PUBLISHED}"

calculate_new_version "${1}"
echo "Generating new release ${PUBLISHED} => ${NEW_VERSION}"

ensure_tooling
ensure_grammar_builds
ensure_rust_binding_builds
ensure_changes_listed

exit 0
update_version_numbers
commit_and_tag

publish_binding rust
publish_binding node
publish_binding python

push_to_upstream

echo Done.