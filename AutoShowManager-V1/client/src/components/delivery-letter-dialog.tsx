import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import type { Sale, Car, Customer } from "@shared/schema";

interface SaleWithDetails extends Sale {
  car: Car;
  customer: Customer;
}

interface DeliveryLetterDialogProps {
  sale: SaleWithDetails;
  onClose: () => void;
}

export function DeliveryLetterDialog({ sale, onClose }: DeliveryLetterDialogProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Delivery Letter</span>
            <Button variant="outline" size="sm" onClick={handlePrint} data-testid="button-print">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 print:p-8" id="delivery-letter">
          <div className="text-center border-b pb-4">
            <h2 className="text-2xl font-bold">VEHICLE DELIVERY LETTER</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Car Showroom Management System
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3 text-lg">Customer Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <p className="font-medium">{sale.customer.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Phone:</span>
                  <p className="font-medium">{sale.customer.phone}</p>
                </div>
                {sale.customer.email && (
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{sale.customer.email}</p>
                  </div>
                )}
                {sale.customer.address && (
                  <div>
                    <span className="text-muted-foreground">Address:</span>
                    <p className="font-medium">{sale.customer.address}</p>
                  </div>
                )}
                {sale.customer.idProof && (
                  <div>
                    <span className="text-muted-foreground">ID Proof:</span>
                    <p className="font-medium">{sale.customer.idProof}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-lg">Vehicle Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Make & Model:</span>
                  <p className="font-medium">{sale.car.make} {sale.car.model}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Registration:</span>
                  <p className="font-medium">{sale.car.registrationNumber}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Year:</span>
                  <p className="font-medium">{sale.car.year}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Color:</span>
                  <p className="font-medium">{sale.car.color}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Mileage:</span>
                  <p className="font-medium">{sale.car.mileage.toLocaleString()} km</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Fuel Type:</span>
                  <p className="font-medium capitalize">{sale.car.fuelType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Transmission:</span>
                  <p className="font-medium capitalize">{sale.car.transmission}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3 text-lg">Payment Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Sale Price:</span>
                <p className="font-medium text-lg">${sale.salePrice}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Sale Date:</span>
                <p className="font-medium">{new Date(sale.saleDate).toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Payment Mode:</span>
                <p className="font-medium capitalize">{sale.paymentMode.replace('_', ' ')}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Amount Paid:</span>
                <p className="font-medium">${sale.totalPaid}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Balance Remaining:</span>
                <p className={`font-medium ${sale.totalRemaining !== "0.00" ? "text-orange-600" : "text-green-600"}`}>
                  ${sale.totalRemaining}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Payment Status:</span>
                <p className="font-medium capitalize">{sale.paymentStatus}</p>
              </div>
            </div>
          </div>

          {sale.notes && (
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Additional Notes</h3>
              <p className="text-sm text-muted-foreground">{sale.notes}</p>
            </div>
          )}

          <div className="border-t pt-6 mt-8">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-sm text-muted-foreground mb-4">Customer Signature</p>
                <div className="border-b border-foreground/20 pb-1"></div>
                <p className="text-xs text-muted-foreground mt-2">{sale.customer.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-4">Authorized Signature</p>
                <div className="border-b border-foreground/20 pb-1"></div>
                <p className="text-xs text-muted-foreground mt-2">Car Showroom</p>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground mt-6">
            <p>This is a computer-generated delivery letter</p>
            <p>Date of Issue: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
