<?php

namespace App\Form;

/**
 * Demo mirror of production SearchQueryType — field names only (no Symfony Form bundle).
 */
final class SearchQueryType
{
    public const PARAMETER_PARAMS = 'params';
    public const PARAMETER_PARAMETERS_QUERY = 'parametersQuery';

    public const FIELD_QUERY_PHRASE = 'queryPhrase';
    public const FIELD_RELATED_SYMBOL = 'relatedSymbol';
    public const FIELD_CATEGORY_ID = 'categoryId';
    public const FIELD_MAIN_CATEGORY_TREE_ID = 'mainCategoryTreeId';
    public const FIELD_MANUFACTURER_IDS = 'manufacturerIds';
    public const FIELD_ZONE_SYMBOL = 'zoneSymbol';
    public const FIELD_KEYWORD_SET_NAME = 'keywordSetName';
}
