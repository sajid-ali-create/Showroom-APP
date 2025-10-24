import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Eye, FileText, DollarSign } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { SaleForm } from "@/components/sale-form";
import { DeliveryLetterDialog } from "@/components/delivery-letter-dialog";
import type { Sale, Car, Customer } from "@shared/schema";

interface SaleWithDetails extends Sale {
  car: Car;
  customer: Customer;
}

export default function Sales() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [viewingLetter, setViewingLetter] = useState<SaleWithDetails | null>(null);

  const { data: sales, isLoading } = useQuery<SaleWithDetails[]>({
    queryKey: ["/api/sales"],
  });

  const filteredSales = sales?.filter((sale) => {
    const matchesSearch =
      searchQuery === "" ||
      sale.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.car.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.car.make.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20";
      case "partial":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
      case "pending":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Sales</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Record and manage vehicle sales
          </p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-sale">
              <Plus className="h-4 w-4 mr-2" />
              Record Sale
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Record New Sale</DialogTitle>
              <DialogDescription>
                Enter sale details and payment information
              </DialogDescription>
            </DialogHeader>
            <SaleForm onSuccess={() => setAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by customer name or car..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-search-sales"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredSales && filteredSales.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Sale Price</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Sale Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.map((sale) => (
                  <TableRow key={sale.id} data-testid={`row-sale-${sale.id}`}>
                    <TableCell className="font-medium">
                      {sale.customer.name}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {sale.car.make} {sale.car.model}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {sale.car.registrationNumber}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3 text-muted-foreground" />
                        <span className="font-medium">{sale.salePrice}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPaymentStatusColor(sale.paymentStatus)}>
                        {sale.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={sale.totalRemaining !== "0.00" ? "text-orange-600 dark:text-orange-400 font-medium" : "text-muted-foreground"}>
                        ${sale.totalRemaining}
                      </span>
                    </TableCell>
                    <TableCell>
                      {new Date(sale.saleDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingLetter(sale)}
                          data-testid={`button-view-sale-${sale.id}`}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingLetter(sale)}
                          data-testid={`button-delivery-letter-${sale.id}`}
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          Letter
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">No sales found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Start by recording your first sale"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Your First Sale
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {viewingLetter && (
        <DeliveryLetterDialog sale={viewingLetter} onClose={() => setViewingLetter(null)} />
      )}
    </div>
  );
}
