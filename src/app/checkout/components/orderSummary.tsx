import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShoppingBag } from "lucide-react"

function OrderSummary() {
    return (
        <Card className="h-fit border-none shadow-sm lg:sticky lg:top-6 lg:col-span-2">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <ShoppingBag className="size-5" />
                    <CardTitle>Order summary</CardTitle>
                </div>
            </CardHeader>

            <CardContent className="grid gap-5">
                {/* Price breakdown */}
                <div className="grid gap-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">
                            Subtotal
                        </span>
                        <span>₹8,130</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-muted-foreground">
                            Taxes
                        </span>
                        <span>₹82</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-muted-foreground">
                            Delivery charges
                        </span>
                        <span>₹100</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-muted-foreground">
                            Discount
                        </span>
                        <span>₹0</span>
                    </div>
                </div>

                <div className="border-t" />

                {/* Total */}
                <div className="flex items-center justify-between">
                    <span className="text-base font-semibold">
                        Order total
                    </span>

                    <span className="text-xl font-bold">
                        ₹8,312
                    </span>
                </div>

                {/* Coupon */}
                <div className="grid gap-2">
                    <Label htmlFor="coupon">Have a coupon?</Label>

                    <div className="flex gap-2">
                        <Input
                            id="coupon"
                            name="coupon"
                            placeholder="Coupon code"
                        />

                        <Button
                            type="button"
                            variant="outline"
                            className="shrink-0"
                        >
                            Apply
                        </Button>
                    </div>
                </div>

                <Button
                    type="button"
                    size="lg"
                    className="w-full"
                >
                    Place order
                </Button>

                <p className="text-center text-xs leading-5 text-muted-foreground">
                    By placing your order, you agree to our terms and
                    conditions.
                </p>
            </CardContent>
        </Card>
    )
}

export default OrderSummary
