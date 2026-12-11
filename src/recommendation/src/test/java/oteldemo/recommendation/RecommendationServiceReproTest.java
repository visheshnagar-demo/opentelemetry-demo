
package oteldemo.recommendation;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import dev.openfeature.sdk.Client;
import io.grpc.stub.StreamObserver;
import io.opentelemetry.api.common.AttributeKey;
import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.SdkTracerProvider;
import io.opentelemetry.sdk.trace.data.SpanData;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
import io.opentelemetry.sdk.OpenTelemetrySdk;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import oteldemo.Demo.Empty;
import oteldemo.Demo.ListProductsResponse;
import oteldemo.Demo.ListRecommendationsRequest;
import oteldemo.Demo.ListRecommendationsResponse;
import oteldemo.Demo.Product;
import oteldemo.ProductCatalogServiceGrpc;

class RecommendationServiceReproTest {

  private InMemorySpanExporter spanExporter;
  private SdkTracerProvider tracerProvider;
  private OpenTelemetrySdk openTelemetrySdk;
  private ProductCatalogServiceGrpc.ProductCatalogServiceBlockingStub mockProductCatalogStub;
  private Client mockFeatureFlagsClient;
  private RecommendationService recommendationService;

  @BeforeEach
  void setUp() {
    spanExporter = InMemorySpanExporter.create();
    tracerProvider = SdkTracerProvider.builder().addSpanProcessor(SimpleSpanProcessor.create(spanExporter)).build();
    openTelemetrySdk = OpenTelemetrySdk.builder().setTracerProvider(tracerProvider).build();

    mockProductCatalogStub = mock(ProductCatalogServiceGrpc.ProductCatalogServiceBlockingStub.class);
    mockFeatureFlagsClient = mock(Client.class);

    // Stub withDeadlineAfter to return the stub itself
    when(mockProductCatalogStub.withDeadlineAfter(anyLong(), any(TimeUnit.class)))
        .thenReturn(mockProductCatalogStub);

    // Create 20 mock products
    List<Product> mockProducts = IntStream.range(0, 20)
        .mapToObj(i -> Product.newBuilder().setId("product-" + i).setName("Product " + i).build())
        .collect(Collectors.toList());

    ListProductsResponse mockListProductsResponse = ListProductsResponse.newBuilder()
        .addAllProducts(mockProducts)
        .build();

    // Stub listProducts to return the mock products
    when(mockProductCatalogStub.listProducts(Empty.getDefaultInstance()))
        .thenReturn(mockListProductsResponse);

    recommendationService = new RecommendationService(
        mockProductCatalogStub,
        mockFeatureFlagsClient,
        openTelemetrySdk,
        2000L
    );
  }

  @AfterEach
  void tearDown() {
    if (tracerProvider != null) {
      tracerProvider.close();
    }
    spanExporter.shutdown();
  }

  @Test
  void testLeakyCacheGrowth() {
    // Call listRecommendations 60 times to trigger cache misses and growth
    for (int i = 0; i < 60; i++) {
      recommendationService.listRecommendations(
          ListRecommendationsRequest.newBuilder().addAllProductIds(Collections.emptyList()).build(),
          mock(StreamObserver.class));
    }

    // Get all finished spans
    List<SpanData> spans = spanExporter.getFinishedSpanItems();

    // Filter for "get_product_list" spans
    List<SpanData> getProductListSpans = spans.stream()
        .filter(span -> "get_product_list".equals(span.getName()))
        .collect(Collectors.toList());

    // Assert that there are some get_product_list spans
    assertTrue(getProductListSpans.size() > 0, "Expected at least one 'get_product_list' span.");

    // Check the cache_entries attribute in the last get_product_list span
    SpanData lastGetProductListSpan = getProductListSpans.get(getProductListSpans.size() - 1);
    Long cacheEntries = lastGetProductListSpan.getAttributes().get(AttributeKey.longKey("demo.recommendation.cache_entries"));

    // Assert that cacheEntries is not null and is within the expected bounds (<= 500)
    // On the buggy base_branch, this will fail as cacheEntries will exceed 500.
    // After the fix, it should pass.
    assertTrue(cacheEntries != null, "Expected 'demo.recommendation.cache_entries' attribute to be present.");
    assertTrue(cacheEntries <= 500,
        "Cache entries should be bounded <= 500, but found: " + cacheEntries);
  }
}
