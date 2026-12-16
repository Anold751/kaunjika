
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function ProductList() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, status")
    .limit(5);

  if (error) {
    return (
      <p className="mt-6 text-red-600">
        Database error: {error.message}
      </p>
    );
  }

  if (!data || data.length === 0) {
    return (
      <p className="mt-6">
        Database connected. No products added yet.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {data.map((product) => (
        <div key={product.id} className="border-b py-4">
          <p>{product.name}</p>
          <p>MK {product.price}</p>
          <p>{product.status}</p>
        </div>
      ))}
    </div>
  );
}

export default function SupabaseTest() {
  return (
    <main className="min-h-screen bg-[#f7f5ef] p-10 text-black">
      <h1 className="text-3xl font-bold">KAUNJIKA PLUG</h1>

      <p className="mt-3 text-green-700">
        Testing Supabase connection
      </p>

      <h2 className="mt-8 text-xl font-semibold">
        Product database
      </h2>

      <Suspense fallback={<p className="mt-6">Connecting to database...</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}
