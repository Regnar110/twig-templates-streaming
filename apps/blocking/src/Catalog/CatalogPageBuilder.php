<?php

namespace App\Catalog;

use App\Form\SearchQueryType;
use App\Service\CatalogDataProvider;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

/**
 * Demo mirror of production CatalogueController::build() — same attribute contract for Twig.
 */
final class CatalogPageBuilder
{
  private const URL_PARAM_ZONE_SYMBOL = 'zoneSymbol';
  private const URL_PARAM_CATEGORY_ID = 'categoryId';
  private const URL_PARAM_PRODUCER_ID = 'producer_id';
  private const URL_PARAM_PARAMETER_ID = 'parameterId';
  private const URL_PARAM_PARAMETER_VALUE_ID = 'parameterValueId';

  private const KEYWORD_SET_BASIC = 'basic';
  private const KEYWORD_SET_EXTENDED = 'extended';

  public function __construct(
    private readonly CatalogDataProvider $catalogDataProvider,
    private readonly UrlGeneratorInterface $router,
  ) {
  }

  public function resolveEarlyRedirect(Request $request): ?RedirectResponse
  {
    if ($request->query->has(SearchQueryType::FIELD_QUERY_PHRASE)
      && !mb_check_encoding($request->query->getString(SearchQueryType::FIELD_QUERY_PHRASE), 'UTF-8')
    ) {
      $request->query->set(
        SearchQueryType::FIELD_QUERY_PHRASE,
        $this->convertToUtf8($request->query->getString(SearchQueryType::FIELD_QUERY_PHRASE)),
      );

      return new RedirectResponse(
        $this->router->generate($request->attributes->get('_route', 'catalog'), $request->query->all()),
      );
    }

    return null;
  }

  public function build(Request $request, string $mode): CatalogPageResult
  {
    $data = $this->buildRequestData($request);

    if ($request->attributes->getInt(self::URL_PARAM_PARAMETER_ID) > 0
      && $request->attributes->getInt(self::URL_PARAM_PARAMETER_VALUE_ID) > 0
    ) {
      $parametersQuery = [[
        'operator' => 'OR',
        'parameterId' => $request->attributes->getInt(self::URL_PARAM_PARAMETER_ID),
        'selectAll' => false,
        'selectionOrder' => 0,
        'values' => [
          $request->attributes->getInt(self::URL_PARAM_PARAMETER_VALUE_ID),
        ],
      ]];

      foreach ($data[SearchQueryType::PARAMETER_PARAMETERS_QUERY] ?? [] as $parameter) {
        if (($parameter['parameterId'] ?? null) !== $request->attributes->getInt(self::URL_PARAM_PARAMETER_ID)) {
          $parameter['selectionOrder'] = count($parametersQuery);
          $parametersQuery[] = $parameter;
        }
      }

      $data[SearchQueryType::PARAMETER_PARAMETERS_QUERY] = $parametersQuery;
    }

    $breadcrumbs = [];
    $attributes = [
      'breadcrumbs' => $breadcrumbs,
      'is_main_page' => true,
      'mode' => $mode,
    ];

    $validationError = $this->validateQueryPhrase($data[SearchQueryType::FIELD_QUERY_PHRASE] ?? null);
    if ($validationError !== null) {
      $attributes['searchServiceError'] = $validationError;

      return new CatalogPageResult($attributes);
    }

    if ($this->hasSearchCriteria($data)) {
      if ($request->query->get('simulateError') === 'E_CONTAINS_ONLY_NEGATIONS') {
        $attributes['searchServiceError'] = [
          'statusCode' => 'E_CONTAINS_ONLY_NEGATIONS',
          'frontMessage' => 'Zapytanie zawiera wyłącznie negacje (symulacja błędu search service).',
        ];

        if (isset($data[SearchQueryType::FIELD_ZONE_SYMBOL])) {
          $attributes['zoneSymbol'] = $data[SearchQueryType::FIELD_ZONE_SYMBOL];
        }

        return new CatalogPageResult($attributes);
      }

      $dataFetchStarted = microtime(true);
      $catalog = $this->catalogDataProvider->getHeavyCatalog();
      $dataFetchMs = CatalogDataProvider::elapsedMs($dataFetchStarted);
      $productSum = count($catalog);

      $keywordSetName = $data[SearchQueryType::FIELD_KEYWORD_SET_NAME] ?? self::KEYWORD_SET_BASIC;
      if ($keywordSetName === self::KEYWORD_SET_BASIC && $productSum === 0) {
        $routeParameters = [
          ...$request->query->all(),
          SearchQueryType::FIELD_KEYWORD_SET_NAME => self::KEYWORD_SET_EXTENDED,
        ];

        return new CatalogPageResult(
          attributes: [],
          redirect: new RedirectResponse($this->router->generate('catalog', $routeParameters)),
        );
      }

      $response = json_encode([
        'productList' => $catalog,
        'productSum' => $productSum,
      ], JSON_THROW_ON_ERROR);
      /** @var array{productList: list<array<string, mixed>>} $responseData */
      $responseData = json_decode($response, true, 512, JSON_THROW_ON_ERROR);

      $attributes = [
        'response' => $response,
        'productList' => $responseData['productList'],
        'breadcrumbs' => $this->buildBreadcrumbs($data),
        'is_main_page' => false,
        'mode' => $mode,
        'catalog' => $catalog,
        'react_props' => ['products' => $catalog],
        'data_fetch_ms' => $dataFetchMs,
      ];

      if ($request->attributes->has(self::URL_PARAM_PRODUCER_ID)) {
        $first = $catalog[0] ?? null;
        $attributes['manufacturerName'] = $first['manufacturerName'] ?? null;
        $attributes['manufacturerId'] = $first['manufacturerId'] ?? null;
      }

      if (isset($data[SearchQueryType::FIELD_ZONE_SYMBOL])) {
        $attributes['zoneSymbol'] = $data[SearchQueryType::FIELD_ZONE_SYMBOL];
      }

      return new CatalogPageResult($attributes, dataFetchMs: $dataFetchMs);
    }

    if (isset($data[SearchQueryType::FIELD_ZONE_SYMBOL])) {
      $attributes['zoneSymbol'] = $data[SearchQueryType::FIELD_ZONE_SYMBOL];
    }

    return new CatalogPageResult($attributes);
  }

  /**
   * @return array<string, mixed>
   */
  public function shellAttributes(string $mode): array
  {
    return [
      'mode' => $mode,
    ];
  }

  /**
   * @return array<string, mixed>
   */
  private function buildRequestData(Request $request): array
  {
    $data = array_filter(
      [
        ...$request->query->all(),
        SearchQueryType::FIELD_CATEGORY_ID => $request->attributes->get('id_category'),
        SearchQueryType::FIELD_MANUFACTURER_IDS => $request->attributes->has(self::URL_PARAM_PRODUCER_ID)
          ? [(int) $request->attributes->get(self::URL_PARAM_PRODUCER_ID)]
          : null,
        SearchQueryType::FIELD_ZONE_SYMBOL => $request->attributes->get(self::URL_PARAM_ZONE_SYMBOL),
        SearchQueryType::PARAMETER_PARAMETERS_QUERY => $this->convertParamsToParametersQuery(
          $request->query->getString(SearchQueryType::PARAMETER_PARAMS),
        ),
      ],
      static fn (mixed $value): bool => $value !== null && $value !== '' && $value !== [],
    );

    // Demo TTFB: /catalog bez parametrów uruchamia ciężkie wyszukiwanie (jak ?queryPhrase=demo).
    if (in_array($request->attributes->get('_route'), ['catalog', 'home'], true) && !$this->hasSearchCriteria($data)) {
      $data[SearchQueryType::FIELD_QUERY_PHRASE] = 'demo';
      $data[SearchQueryType::FIELD_KEYWORD_SET_NAME] = self::KEYWORD_SET_BASIC;
    }

    return $data;
  }

  /**
   * @param array<string, mixed> $data
   */
  private function hasSearchCriteria(array $data): bool
  {
    if ($data === []) {
      return false;
    }

    return !empty($data[SearchQueryType::FIELD_QUERY_PHRASE])
      || !empty($data[SearchQueryType::FIELD_RELATED_SYMBOL])
      || !empty($data[SearchQueryType::FIELD_CATEGORY_ID])
      || !empty($data[SearchQueryType::FIELD_MAIN_CATEGORY_TREE_ID])
      || !empty($data[SearchQueryType::FIELD_MANUFACTURER_IDS]);
  }

  /**
   * @return list<array{label: string, href: string|null}>
   */
  private function buildBreadcrumbs(array $data): array
  {
    $crumbs = [['label' => 'Katalog', 'href' => $this->router->generate('catalog')]];

    if (!empty($data[SearchQueryType::FIELD_QUERY_PHRASE])) {
      $crumbs[] = [
        'label' => (string) $data[SearchQueryType::FIELD_QUERY_PHRASE],
        'href' => null,
      ];
    }

    return $crumbs;
  }

  /**
   * @return list<array{operator: string, parameterId: int, selectAll: bool, selectionOrder: int, values: list<int>}>
   */
  private function convertParamsToParametersQuery(string $params): array
  {
    if ($params === '') {
      return [];
    }

    $decoded = json_decode($params, true);
    if (!is_array($decoded)) {
      return [];
    }

    return $decoded;
  }

  /**
   * @return array{statusCode: string, frontMessage: string}|null
   */
  private function validateQueryPhrase(?string $queryPhrase): ?array
  {
    if ($queryPhrase === null || $queryPhrase === '') {
      return null;
    }

    if (mb_strlen($queryPhrase) > 120) {
      return [
        'statusCode' => 'E_INVALID_QUERY_PHRASE_ERROR',
        'frontMessage' => 'Fraza wyszukiwania jest zbyt długa (max 120 znaków).',
      ];
    }

    return null;
  }

  private function convertToUtf8(string $value): string
  {
    $converted = mb_convert_encoding($value, 'UTF-8', 'ISO-8859-2');

    return is_string($converted) ? $converted : $value;
  }
}
