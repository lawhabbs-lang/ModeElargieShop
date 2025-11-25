export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8 md:p-12">
          <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">Shipping & Return Policy</h1>
          <p className="text-gray-500 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="space-y-8 text-gray-700 dark:text-gray-300">
            {/* Shipping Section */}
            <section className="border-l-4 border-purple-500 pl-6">
              <h2 className="text-2xl font-bold uppercase mb-4">Shipping & Handling</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-2">Made-to-Order Production</h3>
                  <p className="leading-relaxed">
                    All items on MODE ÉLARGIE are produced on-demand through our trusted partners Printful and Printify. This means each item is carefully crafted specifically for your order after purchase.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Production Timeline</h3>
                  <p className="leading-relaxed mb-3">
                    <strong>Estimated production time: 1-3 weeks</strong> from order confirmation. This includes:
                  </p>
                  <ul className="list-disc list-inside space-y-1 leading-relaxed">
                    <li>Design processing and quality checks</li>
                    <li>Production and customization</li>
                    <li>Quality assurance inspection</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Important Notes</h3>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 my-4">
                    <p className="text-sm leading-relaxed">
                      Due to high demand, available materials, and limited production capacity, you may experience longer processing times during peak seasons. We appreciate your patience as we ensure every item meets our quality standards.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Shipping Method</h3>
                  <p className="leading-relaxed">
                    Once your item is produced and inspected, it will be shipped via courier service. Additional shipping time depends on your location and may take 5-10 business days for domestic orders and 2-4 weeks for international orders.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Tracking</h3>
                  <p className="leading-relaxed">
                    A tracking number will be provided via email once your item ships. You'll be able to monitor your package's progress from the production facility to your doorstep.
                  </p>
                </div>
              </div>
            </section>

            {/* Return Policy Section */}
            <section className="border-l-4 border-green-500 pl-6">
              <h2 className="text-2xl font-bold uppercase mb-4">Return & Exchange Policy</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-2">30-Day Return Window</h3>
                  <p className="leading-relaxed">
                    We want you to love your MODE ÉLARGIE purchase. You have <strong>30 days from the date of delivery</strong> to return or exchange items if you're not completely satisfied.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Return Eligibility</h3>
                  <p className="leading-relaxed mb-3">
                    Items are eligible for return if they meet the following conditions:
                  </p>
                  <ul className="list-disc list-inside space-y-1 leading-relaxed">
                    <li>Returned within 30 days of delivery</li>
                    <li>Unworn and unwashed (except trying on for size)</li>
                    <li>All tags and labels still attached</li>
                    <li>In original, resaleable condition</li>
                    <li>Original packaging included</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Non-Returnable Items</h3>
                  <p className="leading-relaxed mb-3">
                    The following items cannot be returned:
                  </p>
                  <ul className="list-disc list-inside space-y-1 leading-relaxed">
                    <li>Custom or heavily personalized items</li>
                    <li>Items with signs of wear or wash</li>
                    <li>Items without original tags or packaging</li>
                    <li>Items damaged by customer mishandling</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Exchanges</h3>
                  <p className="leading-relaxed">
                    If your item doesn't fit perfectly, we're happy to arrange an exchange for a different size or color at no additional cost (excluding shipping). Simply contact us within 30 days of delivery with your request.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">How to Initiate a Return</h3>
                  <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 my-4 space-y-2">
                    <p className="text-sm font-semibold">1. Contact Us</p>
                    <p className="text-sm leading-relaxed">Email us with your order number and reason for return via our newsletter email</p>
                    
                    <p className="text-sm font-semibold mt-3">2. Get Return Label</p>
                    <p className="text-sm leading-relaxed">We'll provide you with a prepaid return label</p>
                    
                    <p className="text-sm font-semibold mt-3">3. Ship It Back</p>
                    <p className="text-sm leading-relaxed">Pack your item securely and use the provided label to ship it back to us</p>
                    
                    <p className="text-sm font-semibold mt-3">4. Receive Refund</p>
                    <p className="text-sm leading-relaxed">Once we receive and inspect your return, we'll process your refund within 5-7 business days</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Refund Timeline</h3>
                  <p className="leading-relaxed">
                    After we receive your return and verify it meets our conditions, refunds are processed within 5-7 business days. Depending on your bank, it may take an additional 3-5 business days for the funds to appear in your account.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Defective Items</h3>
                  <p className="leading-relaxed">
                    If you receive a defective item due to a production error, please contact us immediately with photos. We'll either send you a replacement at no cost or provide a full refund.
                  </p>
                </div>
              </div>
            </section>

            {/* Contact Section */}
            <section className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-bold uppercase mb-3">Questions?</h3>
              <p className="leading-relaxed">
                For any questions about shipping, returns, or exchanges, please reach out to us through our newsletter subscription or contact form. We're here to help make your experience perfect.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
