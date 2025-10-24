import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertSaleSchema, type InsertSale, type Car, type Customer } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const saleFormSchema = insertSaleSchema.extend({
  totalPaid: z.string().min(0),
  totalRemaining: z.string().min(0),
});

type SaleFormData = z.infer<typeof saleFormSchema>;

interface SaleFormProps {
  onSuccess?: () => void;
}

export function SaleForm({ onSuccess }: SaleFormProps) {
  const { toast } = useToast();

  const { data: cars } = useQuery<Car[]>({
    queryKey: ["/api/cars", "available"],
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const form = useForm<SaleFormData>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: {
      carId: "",
      customerId: "",
      salePrice: "",
      saleDate: new Date(),
      paymentMode: "cash",
      totalPaid: "0",
      totalRemaining: "0",
      paymentStatus: "pending",
      deliveryLetterIssued: false,
      notes: "",
    },
  });

  const salePrice = form.watch("salePrice");
  const totalPaid = form.watch("totalPaid");

  const mutation = useMutation({
    mutationFn: async (data: InsertSale) => {
      return await apiRequest("POST", "/api/sales", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Sale recorded successfully",
      });
      onSuccess?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record sale",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SaleFormData) => {
    const salePriceNum = parseFloat(data.salePrice) || 0;
    const totalPaidNum = parseFloat(data.totalPaid) || 0;
    const remaining = salePriceNum - totalPaidNum;

    const paymentStatus = 
      totalPaidNum >= salePriceNum ? "paid" : 
      totalPaidNum > 0 ? "partial" : "pending";

    mutation.mutate({
      ...data,
      totalRemaining: remaining.toFixed(2),
      paymentStatus,
    });
  };

  const availableCars = cars?.filter(car => car.status === "available");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="carId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Car *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-car">
                    <SelectValue placeholder="Choose a car" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableCars?.map((car) => (
                    <SelectItem key={car.id} value={car.id}>
                      {car.make} {car.model} - {car.registrationNumber} (${car.sellingPrice})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Customer *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-customer">
                    <SelectValue placeholder="Choose a customer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers?.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="salePrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Price ($) *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="25000"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      const price = parseFloat(e.target.value) || 0;
                      const paid = parseFloat(totalPaid) || 0;
                      form.setValue("totalRemaining", (price - paid).toFixed(2));
                    }}
                    data-testid="input-sale-price"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="saleDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Date *</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...field}
                    value={
                      field.value instanceof Date
                        ? field.value.toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) => field.onChange(new Date(e.target.value))}
                    data-testid="input-sale-date"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="paymentMode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Mode *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-payment-mode">
                      <SelectValue placeholder="Select payment mode" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="installment">Installment</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="totalPaid"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount Paid ($)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="0"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      const price = parseFloat(salePrice) || 0;
                      const paid = parseFloat(e.target.value) || 0;
                      form.setValue("totalRemaining", (price - paid).toFixed(2));
                    }}
                    data-testid="input-total-paid"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Additional notes..."
                  className="resize-none"
                  {...field}
                  value={field.value || ""}
                  data-testid="input-sale-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button
            type="submit"
            disabled={mutation.isPending}
            data-testid="button-submit-sale"
          >
            {mutation.isPending ? "Recording..." : "Record Sale"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
