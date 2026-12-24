import { NextResponse } from 'next/server';
import { getOrders, getProducts, getShops } from '@/lib/db';

export async function GET() {
  try {
    const orders = getOrders();
    const products = getProducts();
    const shops = getShops();

    const totalOrders = orders.length;
    const deliveredOrders = orders.filter(o => o.status === 'Delivered');
    const pendingOrders = orders.filter(o => o.status === 'Placed');
    const outForDeliveryOrders = orders.filter(o => o.status === 'Out for Delivery');

    const totalRevenue = orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((acc, curr) => acc + curr.grandTotal, 0);

    // Outstanding COD payments (Orders with paymentMethod='COD' and paymentStatus='Pending')
    const pendingCodOrders = orders.filter(
      o => o.paymentMethod === 'COD' && o.paymentStatus === 'Pending' && o.status !== 'Cancelled'
    );
    const totalCodOutstanding = pendingCodOrders.reduce((acc, curr) => acc + curr.grandTotal, 0);

    // Top ordered products aggregation
    const productStats: Record<string, { name: string; cartons: number; units: number; revenue: number; category: string }> = {};
    orders.forEach(order => {
      if (order.status === 'Cancelled') return;
      order.items.forEach(item => {
        if (!productStats[item.productId]) {
          productStats[item.productId] = {
            name: item.productName,
            cartons: 0,
            units: 0,
            revenue: 0,
            category: item.category
          };
        }
        productStats[item.productId].cartons += item.cartons;
        productStats[item.productId].units += item.totalUnits;
        productStats[item.productId].revenue += item.itemTotal;
      });
    });

    const topProducts = Object.values(productStats)
      .sort((a, b) => b.cartons - a.cartons)
      .slice(0, 6);

    // Shop-wise business metrics
    const shopPerformance = shops.map(shop => {
      const shopOrders = orders.filter(o => o.shopId === shop.id && o.status !== 'Cancelled');
      const totalSpent = shopOrders.reduce((sum, o) => sum + o.grandTotal, 0);
      const pendingCod = orders
        .filter(o => o.shopId === shop.id && o.paymentMethod === 'COD' && o.paymentStatus === 'Pending')
        .reduce((sum, o) => sum + o.grandTotal, 0);

      return {
        shopId: shop.id,
        shopName: shop.shopName,
        ownerName: shop.ownerName,
        phone: shop.phone,
        area: shop.area,
        orderCount: shopOrders.length,
        totalBusiness: totalSpent,
        pendingCod
      };
    }).sort((a, b) => b.totalBusiness - a.totalBusiness);

    // Low stock items (stockCartons <= 50)
    const lowStockAlerts = products
      .filter(p => p.stockCartons <= 55)
      .map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        stockCartons: p.stockCartons,
        casePack: p.casePack,
        mrp: p.mrp
      }))
      .sort((a, b) => a.stockCartons - b.stockCartons);

    return NextResponse.json({
      success: true,
      data: {
        totalOrders,
        pendingOrdersCount: pendingOrders.length,
        outForDeliveryCount: outForDeliveryOrders.length,
        deliveredCount: deliveredOrders.length,
        totalRevenue,
        totalCodOutstanding,
        pendingCodOrders,
        topProducts,
        shopPerformance,
        lowStockAlerts
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to compute analytics' }, { status: 500 });
  }
}
