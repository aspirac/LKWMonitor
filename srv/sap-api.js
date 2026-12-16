

const cds = require('@sap/cds');
const { where } = require('@sap/cds/lib/ql/cds-ql');
const { results } = require('@sap/cds/lib/utils/cds-utils');

module.exports = async (srv) => {

    srv.on('READ', async (req) => {
        debugger;
        console.log("=====>>>>API SAP >>> BEFORE CONNECT READ 0001");


        // handle connections

        // case 1. Sales orders
       
        var s4hanaSales = await cds.connect.to('OP_API_SALES_ORDER_SRV_0001');
        console.log("=====>>>>API SAP >>> AFTER CONNECT SALES ORDER");
        var s4hanaFreightOrder = await cds.connect.to('sap_s4_OP_API_FREIGHTORDER_0001_v1');
        console.log("=====>>>>API SAP >>> AFTER CONNECT FREIGHT ORDER");
        var s4hanaFreightUnit = await cds.connect.to('CE_FREIGHTUNIT_0001');
        console.log("=====>>>>API SAP >>> AFTER CONNECT FREIGHT UNIT");

        var s4hanaFreightBooking = await cds.connect.to('CE_FREIGHTBOOKING_0001');
        console.log("=====>>>>API SAP >>> AFTER CONNECT FREIGHT BOOKING");
        var s4hanaInboundDelivery = await cds.connect.to('OP_API_INBOUND_DELIVERY_SRV_0002');
        console.log("=====>>>>API SAP >>> AFTER CONNECT INBOUND DEL");
        var s4hanaOutboundDelivery = await cds.connect.to('OP_API_OUTBOUND_DELIVERY_SRV_0002');
        console.log("=====>>>>API SAP >>> AFTER CONNECT OUT BOUND DEL");
        var s4hanaBusinessPartner = await cds.connect.to('OP_API_BUSINESS_PARTNER_SRV');
        console.log("=====>>>>API SAP >>> AFTER CONNECT BP");
        var s4hanaPlant = await cds.connect.to('sap_s4_CE_PLANT_0001_v1');
        console.log("=====>>>>API SAP >>> AFTER CONNECT PLANT");
   

        

        const objectType = req.target.name;
        var result;
        const { A_SalesOrder, A_SalesOrderItem } = s4hanaSales.entities;
        const { FreightOrder, FreightOrderDocumentReference} = s4hanaFreightOrder.entities;
        const { FreightUnit, FreightUnitDocumentReference, FreightUnitEvent, FreightUnitItem, FreightUnitItemDocRef, FreightUnitStage } = s4hanaFreightUnit.entities;
        const { FreightBooking,FreightBookingDocRef } = s4hanaFreightBooking.entities;
        const { A_InbDeliveryHeader } = s4hanaInboundDelivery.entities;
        const { A_OutbDeliveryHeader, A_OutbDeliveryItem , A_OutbDeliveryDocFlow} = s4hanaOutboundDelivery.entities;
        const { A_BusinessPartner } = s4hanaBusinessPartner.entities;
        const { A_BusinessPartnerAddress } = s4hanaBusinessPartner.entities;
        const { Plant } = s4hanaPlant.entities;


        console.log('Object type = ' + objectType);
        if (objectType.endsWith("SalesOrder")) {
   //         console.log("=====>>>>SalesOrder >>>");
            result = await s4hanaSales.run(SELECT.from(A_SalesOrder).where({ OverallSDProcessStatus: { '!=': 'C' } }));
        }
        if (objectType.endsWith("SalesOrderItem")) {
            console.log("=====>>>>SalesOrderItem >>>");
            result = await s4hanaSales.run(SELECT.from(A_SalesOrderItem));
        }
        else if (objectType.endsWith("FreightOrder")) {
            console.log("=====>>>>Freight Order>>>");
            //  result  = await s4hanaFreightOrder.run(SELECT.from(FreightOrder).columns('FreightOrder', 'FreightOrderType', 'TranspOrdConsignee'));
            result = await s4hanaFreightOrder.run(SELECT.from(FreightOrder));

        }
               else if (objectType.endsWith("FreightOrderDocumentReference")) {
            console.log("=====>>>>Freight Order DocumentReference>>>");
            result = await s4hanaFreightOrder.run(SELECT.from(FreightOrderDocumentReference));

        }
        else if (objectType.endsWith("FreightUnit")) {
            console.log("=====>>>>Freight Unit>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnit));

        }
        else if (objectType.endsWith("FreightUnit")) {
            console.log("=====>>>>Freight Unit>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnit));

        }
        else if (objectType.endsWith("FreightUnitDocumentReference")) {
            console.log("=====>>>>Freight Unit DocumentReference>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnitDocumentReference));

        }
        else if (objectType.endsWith("FreightUnitEvent")) {
            console.log("=====>>>>Freight Unit Event>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnitEvent));

        }
        else if (objectType.endsWith("FreightUnitItem")) {
            console.log("=====>>>>Freight Unit Item>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnitItem));

        }
        else if (objectType.endsWith("FreightUnitItemDocRef")) {
            console.log("=====>>>>Freight Unit ItemDocRef>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnitItemDocRef));

        }
        else if (objectType.endsWith("FreightUnitStage")) {
            console.log("=====>>>>Freight Unit Stage>>>");
            result = await s4hanaFreightUnit.run(SELECT.from(FreightUnitStage));

        }
        else if (objectType.endsWith("FreightBooking")) {
            console.log("=====>>>>Freight Booking >>>");
            // 
            result = await s4hanaFreightBooking.run(SELECT.from(FreightBooking));
        }
           else if (objectType.endsWith("FreightBookingDocRef")) {
            console.log("=====>>>>Freight Booking >>>");
            // 
            result = await s4hanaFreightBooking.run(SELECT.from(FreightBookingDocRef));
        }


        else if (objectType.endsWith("InboundDelivery")) {
            console.log("=====>>>>Inbound Delivery >>>");
            //         result  = await s4hanaInboundDelivery.run(SELECT.from(A_InbDeliveryHeader).columns('DeliveryDocument', 'Supplier'));
            result = await s4hanaInboundDelivery.run(SELECT.from(A_InbDeliveryHeader));
        }
        else if (objectType.endsWith("OutboundDelivery")) {
            console.log("=====>>>>Outbound Delivery >>>");
             result = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryHeader));
        }
        else if (objectType.endsWith("OutboundDeliveryItem")) {
            console.log("=====>>>>Outbound Delivery Item >>>");
             result = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryItem).where({ReferenceSDDocumentCategory: { '=': 'C' } }));
        }
          else if (objectType.endsWith("OutboundDeliveryDocumentFlow")) {
            console.log("=====>>>>Outbound Delivery DocFlow >>>");
             result = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryDocFlow));
        }
        else if (objectType.endsWith("BusinessPartner")) {
            console.log("=====>>>>BusinessPartner >>>");
            result = await s4hanaBusinessPartner.run(SELECT.from(A_BusinessPartner).columns('BusinessPartner', 'BusinessPartnerName', 'Supplier'));
        }
        else if (objectType.endsWith("BusinessPartnerAddress")) {
            console.log("=====>>>> BusinessPartnerAddress >>>");
            result = await s4hanaBusinessPartner.run(SELECT.from(A_BusinessPartnerAddress).columns('BusinessPartner', 'FullName', 'StreetName', 'HouseNumber', 'PostalCode', 'Country'));
        }
        else if (objectType.endsWith("Plant")) {
            console.log("=====>>>> Plant >>>");
            result = await s4hanaPlant.run(SELECT.from(Plant));
        }

        //  console.log("=====>>>>result >>>" + result);

        //     return await salesOrderService.run(SELECT.from('API_SALES_ORDER_SRV.A_SalesOrder').limit(10));
 console.log("=====>>>>Call Xface>>>");
        const cpi = await cds.connect.to('CpiService')

        const endpoint = 'lkw-monitor/sw';
          
   //       const response = await cpi.send({
     //   method: 'GET',
     //   path: '/http/lkw-monitor/sw',
    //    data: req.data.payload,
     //   headers: { 'Content-Type': 'application/json' }
     // });
      
   //  const response = await cpi.tx().get('/http/lkw-monitor/sw');
     //   console.log("=====>>>>API SAP >>> AFTER CONNECT CPI INTEGRATION " + response);
        return result;
    });
};