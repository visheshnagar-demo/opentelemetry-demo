package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"io"
	"strings"
	"testing"
	"time"

	pb "github.com/opentelemetry/opentelemetry-demo/src/product-catalog/genproto/oteldemo"
)

// mockConnector implements driver.Connector to allow mocking sql.DB
type mockConnector struct{}

func (m *mockConnector) Connect(ctx context.Context) (driver.Conn, error) {
	return &mockConn{}, nil
}

func (m *mockConnector) Driver() driver.Driver {
	return &mockDriver{}
}

// mockDriver implements driver.Driver
type mockDriver struct{}

func (m *mockDriver) Open(name string) (driver.Conn, error) {
	return &mockConn{}, nil
}

// mockConn implements driver.Conn and driver.QueryerContext
type mockConn struct{}

func (m *mockConn) Prepare(query string) (driver.Stmt, error) {
	panic("not implemented")
}

func (m *mockConn) Close() error {
	return nil
}

func (m *mockConn) Begin() (driver.Tx, error) {
	return &mockTx{}, nil
}

func (m *mockConn) BeginTx(ctx context.Context, opts driver.TxOptions) (driver.Tx, error) {
	return &mockTx{}, nil
}

func (m *mockConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {
	if strings.Contains(query, "FOR UPDATE") || strings.Contains(query, "CROSS JOIN") {
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(1500 * time.Millisecond):
		}
	}

	if strings.Contains(query, "COUNT(*)") {
		return &mockRows{columns: []string{"count"}, rows: [][]driver.Value{{int64(1)}}, currentRow: -1}, nil
	}

	if strings.Contains(query, "catalog.products") {
		// Mock product for OLJCESPC7Z
		return &mockRows{
			columns: []string{"id", "name", "description", "picture", "price_currency_code", "price_units", "price_nanos", "categories"},
			rows: [][]driver.Value{
				{
					"OLJCESPC7Z",
					"Product Name",
					"Product Description",
					"/pic/OLJCESPC7Z.jpg",
					"USD",
					int64(100),
					int64(0),
					"electronics,gadgets",
				},
			},
			currentRow: -1,
		}, nil
	}
	return nil, nil
}

// mockTx implements driver.Tx and driver.QueryerContext
type mockTx struct{}

func (m *mockTx) Commit() error {
	return nil
}

func (m *mockTx) Rollback() error {
	return nil
}

func (m *mockTx) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {
	if strings.Contains(query, "FOR UPDATE") || strings.Contains(query, "CROSS JOIN") {
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(1500 * time.Millisecond):
		}
	}

	if strings.Contains(query, "COUNT(*)") {
		return &mockRows{columns: []string{"count"}, rows: [][]driver.Value{{int64(1)}}, currentRow: -1}, nil
	}

	if strings.Contains(query, "catalog.products") {
		// Mock product for OLJCESPC7Z
		return &mockRows{
			columns: []string{"id", "name", "description", "picture", "price_currency_code", "price_units", "price_nanos", "categories"},
			rows: [][]driver.Value{
				{
					"OLJCESPC7Z",
					"Product Name",
					"Product Description",
					"/pic/OLJCESPC7Z.jpg",
					"USD",
					int64(100),
					int64(0),
					"electronics,gadgets",
				},
			},
			currentRow: -1,
		}, nil
	}
	return nil, nil
}

// mockRows implements driver.Rows
type mockRows struct {
	columns    []string
	rows       [][]driver.Value
	currentRow int
}

func (m *mockRows) Columns() []string {
	return m.columns
}

func (m *mockRows) Close() error {
	return nil
}

func (m *mockRows) Next(dest []driver.Value) error {
	m.currentRow++
	if m.currentRow >= len(m.rows) {
		return io.EOF
	}

	for i, v := range m.rows[m.currentRow] {
		dest[i] = v
	}
	return nil
}

func TestGetProductReproduction(t *testing.T) {
	oldDB := db
	defer func() { db = oldDB }()
	db = sql.OpenDB(&mockConnector{})

	ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)
	defer cancel()

	productCatalog := &productCatalog{}

	prod, err := productCatalog.GetProduct(ctx, &pb.GetProductRequest{Id: "OLJCESPC7Z"})

	if err != nil {
		t.Fatalf("GetProduct failed: %v", err)
	}
	if prod == nil || prod.Id != "OLJCESPC7Z" {
		t.Fatalf("unexpected product: %+v", prod)
	}

	// If the test reaches here, it means the slow query was fixed or did not occur.
	// This log statement will only be reached on the fixed branch.
	t.Log("GetProduct succeeded as expected after fix.")
}
