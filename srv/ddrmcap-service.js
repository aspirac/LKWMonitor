const cds = require('@sap/cds');
const { redacted, results } = require('@sap/cds/lib/utils/cds-utils');
const { cloudSdk } = require('@sap-cloud-sdk/connectivity');
const { XMLBuilder, XMLParser } = require('fast-xml-parser');

//import { registerDestination } from '@sap-cloud-sdk/connectivity';
const { Readable, PassThrough } = require("stream");
const axios = require('axios');
const express = require("express");
const cfenv = require('cfenv');
const TextBundle = require('@sap/textbundle').TextBundle;
const { current_transaction_isolation_level } = require('@cap-js/hana/lib/cql-functions');
const { SELECT, INSERT } = require('@sap/cds/lib/ql/cds-ql');
const { log } = require('console');
const { cloudSdkExceptionLogger } = require('@sap-cloud-sdk/util');
const { register } = require('module');
//import { getOdataUrl } from './handlers/utilities.js';
var currentProcessID;
var currentPlantID;
class DDRMService extends cds.ApplicationService {
  init() {

    /**
     * Reflect definitions from the service's CDS model
     */
    const { Process, ProcessType, ProcessStatus, SalesOrder } = this.entities
    /**
     * Fill in primary keys for Process.
     * Note: In contrast to Bookings and BookingSupplements that has to happen
     * upon SAVE, as multiple users could create new Travels concurrently.
     */


    /**
     * Fill in defaults for new Bookings when editing Travels.
     */
    var ProcessIn;
    this.on('callInterfaceScale', 'Process.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })



    this.on('callInterfaceScale', 'Process', async req => {

      let result = await this._updateProcessDataScale(req, false);

      //      let result =  this._performInsertScale(req, false);
    })

    this.on('callInterfaceFSE', 'Process.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callInterfaceFSE', 'Process', async req => {

      let result = await this._updateProcessDataFSE(req, false);

      //      let result =  this._performInsertScale(req, false);
    })
    this.on('callSetStatus20', 'Process.drafts', req => {

      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSetStatus20', 'Process', async req => {
      let result = await this._updateProcessStatus(req, false);

    })

    this.on('updateSAPDocuments', 'Process.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('updateSAPDocuments', 'Process', async (req) => {
      debugger;
      var results = [];
      console.log('UPDATE FROM HEADER');
      results = await this._performUpdateSAPDocuments(req, true);
    })

    this.on('updateSAPDocuments', 'ProcessSAPDocumentOut.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSAPSalesOrderOut', 'ProcessSAPDocumentOut.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })


    this.on('callSAPInboundDeliveryOut', 'ProcessSAPDocumentOut.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSAPOutboundDeliveryOut', 'ProcessSAPDocumentOut.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSAPFreightOrderOut', 'ProcessSAPDocumentOut.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })
    this.on('callSAPFreightBookingOut', 'ProcessSAPDocumentOut.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })



    this.on('updateSAPDocuments', 'ProcessSAPDocumentIn.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })


    this.on('callSAPSalesOrderIn', 'ProcessSAPDocumentIn.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })


    this.on('callSAPInboundDeliveryIn', 'ProcessSAPDocumentIn.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSAPOutboundDeliveryIn', 'ProcessSAPDocumentIn.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSAPFreightOrderIn', 'ProcessSAPDocumentIn.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })
    this.on('callSAPFreightBookingIn', 'ProcessSAPDocumentIn.drafts', async req => {
      const messageString = this._getMessage(req, 'MUST_NOT_BE_DRAFT');
      req.error(400, messageString);
    })

    this.on('callSAPSalesOrderOut', 'ProcessSAPDocumentOut', async req => {
      const ID = req.params[0];
      const SalesOrders = req.data;
      //    console.log("=====>>>>Sales Order - Out>>>" + ID + '    ' + param);

      debugger;
      var results = [];
      var res;
      results = await this_getSapSalesOrders(req);
      //console.log("=====>>>>AFTER CALL ");
      res = this._performUpsertSAPSalesOrders(req, results);
      //  console.log(res);
    })

    this.on('callSAPInboundDeliveryOut', 'ProcessSAPDocumentOut', async req => {
      //   console.log("=====>>>>Inbound Delivery - Out>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPInboundDelivery(req);
      console.log("=====>>>>AFTER CALL ");
      res = this._performUpsertSAPInboundDelivery(req, results);


    })

    this.on('callSAPOutboundDeliveryOut', 'ProcessSAPDocumentOut', async req => {
      //    console.log("=====>>>>Outbound Delivery - Out>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPOutboundDelivery(req);
      console.log("=====>>>>AFTER CALL ");
      res = this._performUpsertSAPOutBoundDelivery(req, results);
      console.log(res);
    })

    this.on('callSAPFreightOrderOut', 'ProcessSAPDocumentOut', async req => {
      console.log("=====>>>>FreightOrder - Out>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPFreightOrder(req);
      console.log("=====>>>>AFTER CALL " + results);
    })

    this.on('callSAPFreightBookingOut', 'ProcessSAPDocumentOut', async req => {
      console.log("=====>>>>FreightBooking - Out>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPFreightBooking(req);
      console.log("=====>>>>AFTER CALL " + results);
    })

    this.on('updateSAPDocuments', 'ProcessSAPDocumentOut', async (req) => {
      debugger;
      var results = [];
      results = await this._performUpdateSAPDocuments(req, true);
    })

    this.on('callSAPSalesOrderIn', 'ProcessSAPDocumentIn', async req => {
      console.log("=====>>>>Sales Order - In>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPSalesOrder(req);

    })

    this.on('callSAPInboundDeliveryIn', 'ProcessSAPDocumentIn', async req => {
      console.log("=====>>>>Inbound Delivery - In>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPInboundDelivery(req, false);
      console.log("=====>>>>AFTER CALL ");
    })

    this.on('callSAPOutboundDeliveryIn', 'ProcessSAPDocumentIn', async req => {
      console.log("=====>>>>Outbound Delivery - In>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPOutboundDelivery(req);
      console.log("=====>>>>AFTER CALL ");
    })

    this.on('callSAPFreightOrderIn', 'ProcessSAPDocumentIn', async req => {
      console.log("=====>>>>FreightOrder - In>>>");
      debugger;
      var results = [];
      var res;
      results = await this._getSAPFreightOrder(req);
      console.log("=====>>>>AFTER CALL ");
    })

    this.on('callSAPFreightBookingIn', 'ProcessSAPDocumentIn', async req => {
      console.log("=====>>>>FreightBooking - In>>>");
      debugger;
      var results = [];
      var res;

      results = await this._getSAPFreightBooking(req);
      console.log("=====>>>>AFTER CALL ");
    })
    this.on('updateSAPDocuments', 'ProcessSAPDocumentIn', async (req) => {
      debugger;
      var results = [];
      results = await this._performUpdateSAPDocuments(req, true);
    })

    this.before('READ', 'Process', async (req) => {
      debugger;

      //   const sapClient =
      //     req.headers['sap-client'] ||
      //     req._.req?.query?.['sap-client'];

      const { Process } = cds.entities;
      var results = [];
      console.log("=====>>>>BEFORE READ PROCESS>>>");
      results = await this._performUpdateSAPDocuments(req);
      // Initialize drafts

    })

    this.before('UPDATE', 'Process.drafts', async (req) => {
      debugger;
      console.log("=====>>>>BEFORE UPDATE PROCESS>>>");
      if ('processPlantID_ID' in req.data) {
        console.log("=====>>>>AFTER UPDATE REQ IS IN *>>>");
        const { processPlantID_ID } = req.data;
        currentPlantID = processPlantID_ID.substring(0, 4);
        console.log("=====>>>>AFTER UPDATE PLANT *>>>" + currentPlantID);
      }

      const { Process } = cds.entities;
      var results = [];
      //    results = await this._performUpdateSAPDocuments(req);
      // Initialize drafts

    })

    this.before('PATCH', 'Process', async (req) => {
      debugger;
      console.log("=====>>>>BEFORE PATCH PROCESS>>>");
      //           console.log("=====>>>>AFTER UPDATE *>>>" + req[0].ID);
      // console.log("=====>>>>AFTER UPDATE >>>" + req[0].processID);

      const { Process } = cds.entities;
      var results = [];
      //    results = await this._performUpdateSAPDocuments(req);
      // Initialize drafts

    })

    this.after('READ', 'Process', async (req) => {
      debugger;
      console.log("=====>>>>AFTER READ >>>");
      const { Process } = cds.entities;
      var PID = currentProcessID;
      var Plant;
      Plant = req[0].processPlantID_ID;
      if (Plant !== null && Plant !== undefined) {
        currentPlantID = Plant.substring(0, 4);
      }
      console.log("=====>>>>AFTER PLANT >>>" + currentPlantID);
      var results = [];
      //  results = await this._performUpdateSAPDocuments(req, false);


    })

    this.after('READ', 'Process.drafts', async (req) => {
      debugger;
      const { Process } = cds.entities;
      console.log("=====>>>>AFTER READ drafts 1 >>>");
      var PID = currentProcessID;
      var Plant;
      //   Plant = req.data.processPlantID_ID;
      if (Plant !== null && Plant !== undefined) {
        currentPlantID = Plant.substring(0, 4);
      }
      console.log("=====>>>>AFTER PLANT DRAFTS >>>" + currentPlantID);



    })


    this.before('READ', 'SAPDocument', async (req) => {
      console.log("BEFORE FILTER SAP DOC ");
      return;
      //  currentPlantID = '26A0';
      const condition = { ref: ['Plant'] }, op = '=', val = { val: currentPlantID }
      const filterExpr = [condition, op, val]

      console.log("AFTER FILTER SAP DOC " + currentPlantID);

      if (currentPlantID == undefined)
        return;
      if (!req.query.SELECT.where) {
        req.query.SELECT.where = filterExpr
      } else {
        req.query.SELECT.where = [
          ...req.query.SELECT.where,
          'and',
          ...filterExpr
        ]
      }
    })


    this.after('READ', 'SAPDocument', async (results, req) => {
      debugger;
      console.log("READ SAP DOC " + results.length);
      return;

      const items = Array.isArray(results) ? results : [results]
      var i = 0;
      for (const sapDocument of items) {
        console.log("READ SAP DOC LOOP " + sapDocument.DocNumber + " " + sapDocument.Plant + currentPlantID + ' ' + i);
        //      await results.splice(i, 1);
        i++;
      }



      return;

      if (currentPlantID == null || currentPlantID == undefined) {
        return;
      }
      for (let i = results.length - 1; i >= 0; i--) {
        if (results[i].DocumentKindCode === 'SALESORDER' ||
          results[i].DocumentKindCode === 'OUDELIVERY' ||
          results[i].DocumentKindCode === 'INDELIVERY') {
          if (results[i].Plant !== currentPlantID) {
            await results.splice(i, 1)
            await console.log("RELEVANT i = " + i + " " + results[i].Plant + " " + results[i].DocumentKindCode);
          }

        }
      }


      console.log("=====>>>>After READ SAPDocument>>>" + currentPlantID + " " + results.length);
      const { Process } = cds.entities;




    })





    this.before('CREATE', 'Process', async (req) => {
      debugger;

      console.log("=====>>>>BEFORE CREATE PROCESS>>>");
      const { Process } = cds.entities;
      //  results = await this._performUpdateSAPDocuments(req);
      const { maxID } = await SELECT.one`max(processID) as maxID`.from(Process)
      req.data.processID = maxID + 1;
      //   req.data.processStatusID_ID = '20 - Frei zur Einfahrt';  
    })

    /*
    this.before('CREATE', 'Process.drafts', async (req) => {
      debugger;
      this.contextReq = '20';
      console.log("=====>>>>BEFORE CREATE PROCESS Draft>>>");
      const { Process } = cds.entities;
      debugger;
      var results = [];
      var res;
      //     results = await this._performUpdateSAPDocuments(req);
      console.log("=====>>>>AFTER CALL ");
    })

*/
    this.before('CREATE', 'ProcessSAPDocumentIn', async (req) => {
      debugger;
      var results = [];
      var res;


      const { ProcessSAPDocumentIn } = cds.entities;
      console.log("=====>>>>BEFORE CREATE PROCESS SAP DOCUMENT IN - NON DRAFT>>>");

      const { maxID } = await SELECT.one`max(sapDocumentInID) as maxID`.from(ProcessSAPDocumentIn)


      req.data.sapDocumentInID = maxID + 1;



    })

    this.before('CREATE', 'ProcessSAPDocumentIn.drafts', async (req) => {
      var results = [];
      var res;
      debugger;
      console.log("=====>>>>BEFORE CREATE PROCESS SAP DOCUMENT IN - DRAFT>>>");

      const { ProcessSAPDocumentIn } = cds.entities;
      const { maxID } = await SELECT.one`max(sapDocumentInID) as maxID`.from(ProcessSAPDocumentIn)

      req.data.sapDocumentInID = maxID + 1;

    })


    this.before('CREATE', 'ProcessSAPDocumentOut', async (req) => {
      debugger;
      var results = [];
      var res;



      const { ProcessSAPDocumentOut } = cds.entities;
      console.log("=====>>>>BEFORE CREATE PROCESS SAP DOCUMENT OUT - NON DRAFT>>>");

      const { maxID } = await SELECT.one`max(sapDocumentOutID) as maxID`.from(ProcessSAPDocumentOut)

      console.log("=====>>>>AFTER QUERY PROCESS SAP DOCUMENT OUT>>>");
      req.data.sapDocumentOutID = maxID + 1;



    })
    this.after('CREATE', 'ProcessSAPDocumentOut', async (req) => {
      debugger;
      var results = [];
      var res;



      const { ProcessSAPDocumentOut } = cds.entities;
      console.log("=====>>>>AFTER CREATE PROCESS SAP DOCUMENT OUT " + req.data.sapDocumentOutID);

      //  const { maxID } = await SELECT.one`max(sapDocumentOutID) as maxID`.from(ProcessSAPDocumentOut)

      console.log("=====>>>>AFTER QUERY PROCESS SAP DOCUMENT OUT>>>");
      req.data.sapDocumentOutID = maxID + 1;



    })
    this.before('CREATE', 'ProcessSAPDocumentOut.drafts', async (req) => {
      debugger;
      var results = [];
      var res;



      const { ProcessSAPDocumentOut } = cds.entities;
      console.log("=====>>>>BEFORE CREATE PROCESS SAP DOCUMENT OUT>>>");

      const { maxID } = await SELECT.one`max(sapDocumentOutID) as maxID`.from(ProcessSAPDocumentOut)
      console.log("=====>>>>AFTER QUERY PROCESS SAP DOCUMENT OUT>>>");
      req.data.sapDocumentOutID = maxID + 1;

    })

    /* Utilities for ACTIONS */

    /*retrieve the document kind*/

    this._getDocucumentKindDesc = async function (DocKindID) {
      try {
        const { SAPDocumentKindType } = cds.entities;
        const { SELECT } = cds.ql;
        var q1;
        var newSalesOrderEntries = [];
        var newSAPDocument;
        var newSAPDocumentEntries = [];
        // parse the documents

        q1 = await SELECT.from(SAPDocumentKindType).where`ID=${DocKindID}`;

        return q1;
      } catch (error) {
        // Handle errors during API call<
        //   console.error(error.message);
        this._errorMessage(error.message, req, "getDocucumentKindDesc");
        return (error.message);

      }
    }

    /* retrieve the business partner name  */
    this._getBusinessPartnerName = async function (req, BPID) {
      try {
        const { BusinessPartner } = cds.entities;
        const { SELECT } = cds.ql;
        var q1;
        var bpName = ' ';

        // parse the documents

        q1 = await SELECT.from(BusinessPartner).where`BPID=${BPID}`.columns('Name');
        //console.log( ' BP ID  '+ BPID);
        return q1[0].Name;
      } catch (error) {
        // Handle errors during API call<
        //     console.error(error.message);
        return ' ';
        //   this._errorMessage(error.message, req, "getBusinessPartner Name");
        //   return ' ';
        //   return (error.message);

      }
    }
    this._performUpsertBusinessPartners = async function (req, oData) {
      try {
        const { BusinessPartner } = cds.entities;
        const { UPSERT, INSERT } = cds.ql;
        var newBusinessPartner;
        var newBusinessPartnerEntries = [];

        // parse the documents



        oData.forEach((item, index) => {


          newBusinessPartner = {
            BPID: oData[index].BusinessPartner,
            Supplier: oData[index].Supplier,
            Name: oData[index].BusinessPartnerName,

          };
          newBusinessPartnerEntries.push(newBusinessPartner);

        });
        //    await UPSERT.into(SalesOrder).entries(newSalesOrderEntries);
        await UPSERT.into(BusinessPartner).entries(newBusinessPartnerEntries);

        //   const { result } = UPSERT.into(SalesOrder).entries(newSalesOrderEntries);

        return newBusinessPartnerEntries;
      } catch (error) {
        // Handle errors during API call<
        //     console.error(error.message);
        return null;
        //     this._errorMessage(error.message, req, "performInsert BusinessPartner");
        return (error.message);

      }
    }

    this._performUpsertPlants = async function (req, oData) {
      try {
        const { ProcessPlant } = cds.entities;
        const { UPSERT, INSERT } = cds.ql;
        var newPlant;
        var newPlantEntries = [];

        // parse the documents



        oData.forEach((item, index) => {


          newPlant = {
            ID: oData[index].Plant + " - " + oData[index].PlantName,
            PlantName: oData[index].PlantName,
            PlantName_ID: oData[index].Plant,
            SalesOrganization: oData[index].SalesOrganization,
            DistributionChannel: oData[index].DistributionChannel,
            Division: oData[index].Division,

          };
          newPlantEntries.push(newPlant);
        });
        //    await UPSERT.into(SalesOrder).entries(newSalesOrderEntries);
        await UPSERT.into(ProcessPlant).entries(newPlantEntries);


        return newPlantEntries;
      } catch (error) {
        // Handle errors during API call<
        //     console.error(error.message);
        return null;
        //     this._errorMessage(error.message, req, "performInsert Plant");
        return (error.message);

      }
    }

    this._performUpsertSAPSalesOrders = async function (req, oData, addresses, SAPDocuments) {
      try {
        const { SalesOrder, SAPDocument } = cds.entities;
        const { UPSERT, INSERT } = cds.ql;
        var newSalesOrder;
        var newSalesOrderEntries = [];
        var newSAPDocument;
        var newSAPDocumentEntries = [];
        // parse the documents
        var q1 = await this._getDocucumentKindDesc('SALESORDER');
        var BPName = ' ';
        var addresse;
        var addr;
        var ID;



        //     oData.forEach((item, index) => {
        //     oData.forEach((item, index) =>{ 

        for (const item of oData) {

          BPName = await this._getBusinessPartnerName(req, item.SoldToParty);
          addr = addresses.find((element) => element.BusinessPartner === item.SoldToParty);
          if (typeof addr !== 'undefined') {
            addresse = await this._getAddress(addr);

          } else
            addresse = "Sammelladung";
          ID = item.SalesOrder;
          newSAPDocument = {
            DocNumberID: ID,
            DocNumber: item.SalesOrder,
            DocType: item.SalesOrderType,
            Plant: item.SalesOrganization,
            //     DocTypeDesc: ' ',
            DocumentKindCode: 'SALESORDER',
            DocumentKindDescription: q1[0].description,
            DocumentKindDescriptionDE: q1[0].descriptionDE,
            //     description: ' ',
            CustomerNumber: item.SoldToParty,
            Address: addresse,
            CustomerName: BPName,
            hierarchyLevel: 0,
            parentNodeID: item.SalesOrder,
            drillState: "expanded",
            Sequence: "A",
            TopSalesOrder: item.SalesOrder


          };
          newSAPDocumentEntries.push(newSAPDocument);

        };

        await UPSERT.into(SAPDocument).entries(newSAPDocumentEntries);



        return newSalesOrderEntries;
      } catch (error) {
        // Handle errors during API call<
        //     console.error(error.message);
        this._errorMessage(error.message, req, "performInsert SalesOrder");
        return (error.message);

      }
    }

    this._performUpsertSAPFreightOrders = async function (req, oData, addresses, SAPDocuments, SAPFreightOrderDocumentReference, SAPSalesOrders, SAPOutboundToSalesOrders) {
      try {
        const { SAPDocument } = cds.entities;
        const { UPSERT, INSERT } = cds.ql;

        var newSAPDocument;
        var newSAPDocumentEntries = [];
        var salesOrders = [];
        // parse the documents
        var q1 = await this._getDocucumentKindDesc('FREIGHTORD');
        var BPName = ' ';
        var addr;
        var addresse;
        var parent;
        var ID;
        var salesOrder;
        var outboundDelivery;
        var TopSalesOrder;
        var BPNumber;
        var Plant;

        console.log('>>>>>>> performUpsertSAPFreightOrders');
        for (const item of oData) {
          //   console.log(item.FreightOrder + ' ' + item.TranspOrdConsignee);
          BPName = await this._getBusinessPartnerName(req, item.TranspOrdConsignee);
          // read the bp address
          addr = addresses.find((element) => element.BusinessPartner === item.TranspOrdConsignee);
          if (typeof addr !== 'undefined') {
            addresse = await this._getAddress(addr);

          } else
            addresse = "Sammelladung";
          //     console.log(addresse);

          // retrieve the linked outbound delivery document
          const TransportationOrderUUID = item.TransportationOrderUUID;
          const FreightOrders = SAPFreightOrderDocumentReference.filter(item => item.TransportationOrderUUID.split(',').indexOf(TransportationOrderUUID) !== -1)
          //   console.log(SAPOutboundToSalesOrders);
          for (const fo of FreightOrders) {

            BPNumber = item.TranspOrdConsignee;
            parent = fo.TranspOrdDocReferenceID;
            if (parent == null)
              ID = item.FreightOrder;
            else
              ID = item.FreightOrder + '/' + parent;

            // we have the outbound delivery . Get the corresponding Sales Order
            salesOrder = SAPOutboundToSalesOrders.filter(item => item.DocNumber.split(',').indexOf(fo.TranspOrdDocReferenceID) !== -1)

            //    console.log(' Found ' + fo.TranspOrdDocReferenceID + ' SALES ORDER ' + salesOrder + ' .' + salesOrder.length + '  ' + item.FreightOrder);
            if (salesOrder.length > 0) {
              TopSalesOrder = salesOrder[0].parentNodeID;
              if (addresse == "Sammelladung") {
                addresse = salesOrder[0].Address;
                BPName = salesOrder[0].CustomerName;
                BPNumber = salesOrder[0].CustomerNumber;
                Plant = salesOrder[0].Plant;
              }

            }
            if (TopSalesOrder != parent) {
              newSAPDocument = {
                DocNumberID: ID,
                DocNumber: item.FreightOrder,
                DocType: item.FreightOrderType,
                DocumentKindCode: 'FREIGHTORD',
                DocumentKindDescription: q1[0].description,
                DocumentKindDescriptionDE: q1[0].descriptionDE,
                CustomerNumber: BPNumber,
                Address: addresse,
                CustomerName: BPName,
                hierarchyLevel: 2,
                parentNodeID: parent,
                //   parent_DocNumberID:parent,
                drillState: "leaf",
                Sequence: "C",
                TopSalesOrder: TopSalesOrder,
                Plant: Plant
              };
              //       console.log('INSERT FREIGHTORDER');
              newSAPDocumentEntries.push(newSAPDocument);
            }
          };
        };

        await UPSERT.into(SAPDocument).entries(newSAPDocumentEntries);



        return newSAPDocumentEntries;
      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        return null;
        //    this._errorMessage(error.message, req, "performInsert SalesOrder");
        //    return (error.message);

      }
    }

    this._performUpsertSAPFreightBookings = async function (req, oData, addresses, SAPDocuments, SAPFreightBookingDocRef, SAPOutboundToSalesOrders, SAPOutboundDeliveries) {
      try {

        const { SAPDocument } = cds.entities;
        const { UPSERT, INSERT } = cds.ql;

        var newSAPDocument;
        var newSAPDocumentEntries = [];
        // parse the documents
        var q1; // = await this._getDocucumentKindDesc('FREIGHTBK'); 
        var See = await this._getDocucumentKindDesc('ZFBS');
        var Luft = await this._getDocucumentKindDesc('ZFBL');
        var BPName = ' ';
        var addr;
        var addresse;
        var ID;
        var parent;
        var salesOrder;
        var outboundDelivery;
        var TopSalesOrder;
        var salesOrders = [];
        var BPNumber;
        var Plant;
        var OutboundDeliveries = [];

        for (const item of oData) {
          //    console.log(item.FreightOrder);
          BPName = await this._getBusinessPartnerName(req, item.Carrier);
          addr = addresses.find((element) => element.BusinessPartner === item.Carrier);
          if (typeof addr !== 'undefined') {
            addresse = await this._getAddress(addr);

          } else
            addresse = "Sammelladung";
          ID = item.TransportationOrder;

          // retrieve the linked outbound delivery
          const TransportationOrderUUID = item.TransportationOrderUUID;
          const FreightBookings = SAPFreightBookingDocRef.filter(item => item.TransportationOrderUUID.split(',').indexOf(TransportationOrderUUID) !== -1)
          for (const fo of FreightBookings) {
            parent = fo.TranspOrdDocReferenceID; // we have found the parent
            if (parent == null)
              ID = item.TransportationOrder;
            else
              ID = item.TransportationOrder + '/' + parent;
            salesOrder = SAPOutboundToSalesOrders.filter(item => item.DocNumber.split(',').indexOf(fo.TranspOrdDocReferenceID) !== -1)

            BPNumber = item.Carrier;
            if (salesOrder.length > 0) {

              TopSalesOrder = salesOrder[0].parentNodeID;

              // 1. Check if 
              // now adjust the address
              if (addresse == "Sammelladung") {
                addresse = salesOrder[0].Address;
                BPName = salesOrder[0].CustomerName;
                BPNumber = salesOrder[0].CustomerNumber;
                Plant = salesOrder[0].Plant;
              }

            }
            if (TopSalesOrder != parent) {

              if (item.TransportationOrderType == 'ZFBS')
                q1 = See;
              else
                q1 = Luft;

              newSAPDocument = {
                DocNumberID: ID,
                DocNumber: item.TransportationOrder,
                DocType: item.TransportationOrderType,
                //     DocTypeDesc: item.FreightOrderDescription,
                DocumentKindCode: 'FREIGHTBK',
                DocumentKindDescription: q1[0].description,
                DocumentKindDescriptionDE: q1[0].descriptionDE,
                CustomerNumber: BPNumber,
                Address: addresse,
                CustomerName: BPName,
                hierarchyLevel: 2,
                parentNodeID: parent,
                drillState: "expanded",
                Sequence: "D",
                TopSalesOrder: TopSalesOrder,
                Plant: Plant

              };

              newSAPDocumentEntries.push(newSAPDocument);
              // now adjust the outbound deliveries
              // find the outbound delivery document

              //   console.log('Transportation Order Found !' + item.TransportationOrder + ' ' + item.TransportationOrderUUID + ' Parent is  ' + parent);
              OutboundDeliveries = SAPOutboundToSalesOrders.filter(item => item.DocNumber.split(',').indexOf(parent) !== -1);
              // update the deliveries
              if (OutboundDeliveries.length > 0) {
                newSAPDocument = {
                  DocNumberID: OutboundDeliveries[0].DocNumberID,
                  DocNumber: OutboundDeliveries[0].DocNumber,
                  parentNodeID: item.TransportationOrder

                };
                newSAPDocumentEntries.push(newSAPDocument);
              }

              //    




            }
          }
        };

        debugger;
        await UPSERT.into(SAPDocument).entries(newSAPDocumentEntries);



        return newSAPDocumentEntries;
      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        //   return null;
        this._errorMessage(error.message, req, "performInsert Freight Booking");
        return (error.message);

      }
    }
    this._getAddress = async function (addr) {
      var address;

      address = addr.FullName + ' ' + addr.StreetName + ' ' + addr.HouseNumber + ' ' + addr.PostalCode + ' ' + addr.Country;
      return address;
    }



    this._performUpsertSAPInboundDelivery = async function (req, oData, addresses, SAPDocuments) {
      try {
        const { InboundDelivery, SAPDocument } = cds.entities;
        const { UPSERT } = cds.ql;
        var newInboundDelivery;
        var newInboundDeliveryEntries = [];
        var newSAPDocument;
        var newSAPDocumentEntries = [];
        var q1 = await this._getDocucumentKindDesc('INDELIVERY');
        var BPName = ' ';
        var addr;
        var ID;
        var addresse;


        // parse the documents
        for (const item of oData) {

          BPName = await this._getBusinessPartnerName(req, item.Supplier);
          if (BPName == null) BPName = ' ';
          addr = addresses.find((element) => element.BusinessPartner === item.Supplier);
          if (typeof addr !== 'undefined') {
            addresse = await this._getAddress(addr);

          } else
            addresse = "Sammelladung";
          ID = item.DeliveryDocument;
          newSAPDocument = {
            DocNumberID: ID,
            DocNumber: item.DeliveryDocument,
            DocType: ' ',
            //     DocTypeDesc: ' ',
            DocumentKindCode: 'INDELIVERY',
            Plant: item.ShippingPoint,
            DocumentKindDescription: q1[0].description,
            DocumentKindDescriptionDE: q1[0].descriptionDE,
            CustomerNumber: item.Supplier,
            Address: addresse,
            CustomerName: BPName,
            hierarchyLevel: 0,
            parentNodeID: null,
            drillState: "expanded",
            Sequence: "E"
          }
          newSAPDocumentEntries.push(newSAPDocument);

        };

        await UPSERT.into(SAPDocument).entries(newSAPDocumentEntries);



        return newInboundDeliveryEntries;



      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message, req, "performInsert Inbound Delivery");
        return (error.message);

      }
    }

    this._performUpsertSAPOutBoundDelivery = async function (req, oData, addresses, SAPDocuments, SAPOutboundDeliveryItems, SAPOutboundToSalesOrders) {
      try {
        const { OutboundDelivery, SAPDocument } = cds.entities;
        const { UPSERT } = cds.ql;
        var newOutBoundDelivery;
        var newOutBoundDeliveryEntries = [];
        var newSAPDocument;

        var newSAPDocumentEntries = [];
        var q1 = await this._getDocucumentKindDesc('OUDELIVERY');
        var BPName = ' ';
        var addr;
        var addresse;
        var salesOrder;
        var ID;
        var arrayKey = [];

        console.log('>>>>>>> performUpsertSAPOutBoundDelivery');
        for (const item of oData) {


          BPName = await this._getBusinessPartnerName(req, item.SoldToParty);
          addr = addresses.find((element) => element.BusinessPartner === item.SoldToParty);
          if (typeof addr !== 'undefined') {
            addresse = await this._getAddress(addr);

          } else
            addresse = "Sammelladung";
          const DeliveryDocument = item.DeliveryDocument;
          const salesOrders = SAPOutboundDeliveryItems.filter(item => item.DeliveryDocument.split(',').indexOf(DeliveryDocument) !== -1)
          // find the sales order 
          var parent = '';
          var salesOrder;
          for (const so of salesOrders) {
            //         console.log('Sales order : ' + so.ReferenceSDDocument + ' ' +
            //           so.DeliveryDocument + ' ' + so.ReferenceSDDocumentItem + ' '
            //           + so.ReferenceSDDocumentCategory + ' ' + salesOrders.length);
            parent = so.ReferenceSDDocument;
            salesOrder = so.ReferenceSDDocument;
            if (parent == null)
              ID = item.DeliveryDocument + parent;
            else
              ID = item.DeliveryDocument + '/' + parent;

            //    if (parent == null)
            //    parent = item.DeliveryDocument;


            //         console.log('------------------------------');
            // check for the item already existing

            arrayKey = newSAPDocumentEntries.filter(item => item.DocNumberID.split(',').indexOf(ID) !== -1)
            //        console.log('retrieved ' + arrayKey.length + 'ID ' + ID);

            if (arrayKey.length == 0) {

              newSAPDocument = {
                DocNumberID: ID,
                DocNumber: item.DeliveryDocument,
                DocType: 'NA',
                //    DocTypeDesc: ' ',
                DocumentKindCode: 'OUDELIVERY',
                Plant: item.ShippingPoint,
                DocumentKindDescription: q1[0].description,
                DocumentKindDescriptionDE: q1[0].descriptionDE,
                //      description: ' ',
                CustomerNumber: item.SoldToParty,
                CustomerName: BPName,
                Address: addresse,
                LoadingDateTime: item.LoadingDate,
                hierarchyLevel: 1,
                parentNodeID: parent,
                //    parent_DocNumberID: parent,
                drillState: "expanded",
                Sequence: 'B',
                TopSalesOrder: salesOrder

              };
              newSAPDocumentEntries.push(newSAPDocument);

              SAPOutboundToSalesOrders.push(newSAPDocument);
            }
          }
        };

        //      console.log(newSAPDocumentEntries);

        await UPSERT.into(SAPDocument).entries(newSAPDocumentEntries);
        return newOutBoundDeliveryEntries;
      } catch (error) {
        // Handle errors during API call<
        //    console.error(error.message);
        this._errorMessage(error.message, "Perform Insert Outbound delivery");
        return (error.message);

      }
    }
    this._performUpsertSAPDocuments = async function (req, oData) {
      try {
        const { SAPDocument } = cds.entities;
        const { UPSERT } = cds.ql;
        var newSapDocument;
        var newSapDocumentEntries = [];
        // parse the documents
        oData.forEach((item, index) => {


          newSapDocument =
          {
            DocNumber: oData[index].SalesOrder,
            DocType: oData[index].SalesOrderType,
            CustomerNumber: oData[index].SoldToParty,
            DocTypeDesc: "               ",
            //     description: "               ",
            //     CustomerName: "               ",


          };
          newSapDocumentEntries.push(newSapDocument);
          UPSERT.into(SAPDocument).entries(newSapDocumentEntries);

          console.log(newSapDocumentEntries);
          newSapDocumentEntries = [];
        });


        //    console.log(newSapDocumentEntries);
        const { result } = UPSERT.into(SAPDocument).entries(newSapDocumentEntries);
        //console.log(result);

        return;
      } catch (error) {
        // Handle errors during API call<
        //console.error(error.message);
        this._errorMessage(error.message, req, "performInsertSAP");
        return (error.message);

      }
    }



    this._getSAPBusinessPartners = async function (req, addresses) {
      try {

        var s4hanaBusinessPartner = await cds.connect.to('OP_API_BUSINESS_PARTNER_SRV');
        var result;


        const { A_BusinessPartner, A_BusinessPartnerAddress } = s4hanaBusinessPartner.entities;
        debugger;
        var results = [];
        //     var addresses = [];
        results = await s4hanaBusinessPartner.run(SELECT.from(A_BusinessPartner).columns('BusinessPartner', 'BusinessPartnerName', 'Supplier'));
        addresses = await s4hanaBusinessPartner.run(SELECT.from(A_BusinessPartnerAddress).columns('BusinessPartner', 'FullName', 'StreetName', 'HouseNumber', 'PostalCode', 'Country'));

        //     var addr = addresses.find((item) => item.BusinessPartner === 2);

        //   console.log("=====>>>>AFTER QUERY PROCESS SAP DOCUMENT IN getBusinessPartner>>>");
        return results;
      } catch (error) {
        // Handle errors during API call

        //  console.error(error.message);
        //  console.log("=====>>>>ERROR >>> getSAPBP");
        this._errorMessage(error.message, req, "getSAPBP");
        return (error.message);

      }
    }

    this._getSAPBusinessPartnersAddresses = async function (req) {
      try {

        var s4hanaBusinessPartner = await cds.connect.to('OP_API_BUSINESS_PARTNER_SRV');
        var result;


        const { A_BusinessPartnerAddress } = s4hanaBusinessPartner.entities;
        debugger;
        var results = [];

        results = await s4hanaBusinessPartner.run(SELECT.from(A_BusinessPartnerAddress).columns('BusinessPartner', 'FullName', 'StreetName', 'HouseNumber', 'PostalCode', 'Country'));

        //     var addr = addresses.find((item) => item.BusinessPartner === 2);


        return results;
      } catch (error) {
        // Handle errors during API call

        // console.error(error.message);
        //   console.log("=====>>>>ERROR >>> getSAPBPAddress");
        this._errorMessage(error.message, req, "getSAPBPAddress");
        return (error.message);

      }
    }


    this._getSAPPlants = async function (req) {
      try {

        var s4hanaPlant = await cds.connect.to('sap_s4_CE_PLANT_0001_v1');
        var result;


        const { Plant } = s4hanaPlant.entities;
        debugger;
        var results = [];

        results = await s4hanaPlant.run(SELECT.from(Plant).columns('Plant', 'PlantName', 'SalesOrganization', 'DistributionChannel', 'Division'));

        return results;
      } catch (error) {
        // Handle errors during API call


        this._errorMessage(error.message, req, "getSAPPlants");
        return (error.message);

      }
    }

    this._getSAPSalesOrder = async function (req) {
      try {

        var s4hanaSales = await cds.connect.to('OP_API_SALES_ORDER_SRV_0001');
        var result;


        const { A_SalesOrder, A_SalesOrderItem } = s4hanaSales.entities;
        debugger;
        var results = [];

        // results = await s4hanaSales.run(SELECT.from(A_SalesOrder).where({ OverallSDProcessStatus: { '!=': 'C' } }).columns('SalesOrder', 'SalesOrderType', 'SoldToParty', 'OverallSDProcessStatus', 'SalesOrganization'));
        results = await s4hanaSales.run(SELECT.from(A_SalesOrder).columns('SalesOrder', 'SalesOrderType', 'SoldToParty', 'OverallSDProcessStatus', 'SalesOrganization'));


        return results;
      } catch (error) {
        // Handle errors during API call

        //     console.error(error.message);
        //     
        this._errorMessage(error.message, req, "getSAPSalesOrder");
        return (error.message);

      }
    }

    this._getSAPSalesOrderItems = async function (req) {
      try {

        var s4hanaSalesItems = await cds.connect.to('OP_API_SALES_ORDER_SRV_0001');
        var result;


        const { A_SalesOrderItem } = s4hanaSalesItems.entities;
        debugger;
        console.log("Get Sales Order Items");
        var results = [];

        results = await s4hanaSalesItems.run(SELECT.from(A_SalesOrderItem).columns('SalesOrder', 'SalesOrderItem'));


        return results;
      } catch (error) {
        // Handle errors during API call

        //     console.error(error.message);
        //     
        this._errorMessage(error.message, req, "getSAPSalesOrderItem");
        return (error.message);

      }
    }


    this._getSAPInboundDelivery = async function (req) {
      try {


        var s4hanaInboundDelivery = await cds.connect.to('OP_API_INBOUND_DELIVERY_SRV_0002');
        var result;


        const { A_InbDeliveryHeader } = s4hanaInboundDelivery.entities;
        debugger;
        var results = [];
        results = await s4hanaInboundDelivery.run(SELECT.from(A_InbDeliveryHeader).columns('DeliveryDocument', 'Supplier', 'ShippingPoint'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //    console.error(error.message);
        //    console.log("=====>>>>ERROR >>> getInboundDelivery");
        this._errorMessage(error.message, req, "getInboundDelivery");
        return (error.message);

      }
    }


    this._getSAPOutboundDelivery = async function (req) {
      try {


        var s4hanaOutboundDelivery = await cds.connect.to('OP_API_OUTBOUND_DELIVERY_SRV_0002');
        var result;


        const { A_OutbDeliveryHeader } = s4hanaOutboundDelivery.entities;
        debugger;
        var results = [];
        results = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryHeader).columns('DeliveryDocument', 'SoldToParty', 'ShippingPoint'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //      console.error(error.message);
        //      console.log("=====>>>>ERROR >>> getOutboundDelivry");
        this._errorMessage(error.message, req, "getOutboundDelivery");
        return (error.message);

      }
    }

    this._getSAPOutboundDeliveryItems = async function (req) {
      try {


        var s4hanaOutboundDelivery = await cds.connect.to('OP_API_OUTBOUND_DELIVERY_SRV_0002');
        var result;


        const { A_OutbDeliveryItem } = s4hanaOutboundDelivery.entities;
        debugger;
        var results = [];
        //     results = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryItem).where({ReferenceSDDocumentCategory: { '!=': 'C' } }).columns('ReferenceSDDocument', 'ReferenceSDDocumentItem', 'DeliveryDocument', 'ReferenceSDDocumentCategory'));
        results = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryItem).where({ ReferenceSDDocumentCategory: { '=': 'C' } }).columns('ReferenceSDDocument', 'ReferenceSDDocumentItem', 'DeliveryDocument', 'ReferenceSDDocumentCategory'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //      console.error(error.message);
        //      console.log("=====>>>>ERROR >>> getOutboundDelivry");
        this._errorMessage(error.message, req, "getOutboundDeliveryItem");
        return (error.message);

      }
    }


    this._getSAPFreightOrder = async function (req) {
      try {


        var s4hanaFreightOrder = await cds.connect.to('sap_s4_OP_API_FREIGHTORDER_0001_v1');
        var result;
        const { FreightOrder } = s4hanaFreightOrder.entities;

        debugger;
        var results = [];
        results = await s4hanaFreightOrder.run(SELECT.from(FreightOrder).columns('FreightOrder', 'FreightOrderType', 'TranspOrdConsignee'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //    console.error(error.message);
        //    console.log("=====>>>>ERROR >>> getFreightOrder");
        this._errorMessage(error.message, req, "getFreightOrder");
        return (error.message);

      }
    }

    this._getSAPFreightOrderDocumentReference = async function (req) {
      try {


        var s4hanaFreightOrderDocumentReference = await cds.connect.to('sap_s4_OP_API_FREIGHTORDER_0001_v1');
        var result;


        const { FreightOrderDocumentReference } = s4hanaFreightOrderDocumentReference.entities;
        debugger;
        var results = [];
        //     results = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryItem).where({ReferenceSDDocumentCategory: { '!=': 'C' } }).columns('ReferenceSDDocument', 'ReferenceSDDocumentItem', 'DeliveryDocument', 'ReferenceSDDocumentCategory'));
        results = await s4hanaFreightOrderDocumentReference.run(SELECT.from(FreightOrderDocumentReference).columns('TransportationOrderUUID', 'TranspOrdDocReferenceID'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //      console.error(error.message);
        //      console.log("=====>>>>ERROR >>> getOutboundDelivry");
        this._errorMessage(error.message, req, "getFreightOrderDocumentReference");
        return (error.message);

      }
    }

    this._getSAPFreightBooking = async function (req) {
      try {

        var s4hanaFreightBooking = await cds.connect.to('CE_FREIGHTBOOKING_0001');
        var result;
        const { FreightBooking } = s4hanaFreightBooking.entities;

        debugger;
        var results = [];
        results = await s4hanaFreightBooking.run(SELECT.from(FreightBooking).columns('TransportationOrder', 'TransportationOrderType', 'Carrier'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //  console.error(error.message);
        //  console.log("=====>>>>ERROR >>> getFreightBooking");
        this._errorMessage(error.message, req, "getFreigthBooking");
        return (error.message);

      }
    }


    this._getSAPFreightBookingDocRef = async function (req) {
      try {


        var s4hanaFreightBookingDocRef = await cds.connect.to('CE_FREIGHTBOOKING_0001');
        var result;


        const { FreightBookingDocRef } = s4hanaFreightBookingDocRef.entities;
        debugger;
        var results = [];
        //     results = await s4hanaOutboundDelivery.run(SELECT.from(A_OutbDeliveryItem).where({ReferenceSDDocumentCategory: { '!=': 'C' } }).columns('ReferenceSDDocument', 'ReferenceSDDocumentItem', 'DeliveryDocument', 'ReferenceSDDocumentCategory'));
        results = await s4hanaFreightBookingDocRef.run(SELECT.from(FreightBookingDocRef).columns('TransportationOrderUUID', 'TranspOrdDocReferenceID'));
        return results;
      } catch (error) {
        // Handle errors during API call

        //      console.error(error.message);
        //      console.log("=====>>>>ERROR >>> getOutboundDelivry");
        this._errorMessage(error.message, req, "getFreightBookingDocRef");
        return (error.message);

      }
    }
    // update all sap documents 
    this._performUpdateSAPDocuments = async function (req, forceUpdate) {
      try {
        var results = [];
        var addresses = [];
        var SAPDocuments = [];
        var SAPSalesOrders = [];
        var SAPOutboundDeliveries = [];
        var SAPInboundDeliveries = [];

        var SAPFreightOrders = [];

        var SAPFreightOrderDocumentReference = [];
        var SAPOutboundDeliveryItems = [];
        var SAPFreightBookings = [];
        var SAPFreightBookingDocRef = [];
        var SAPOutboundToSalesOrders = [];
        var res;
        var messageString;

        //    await delete SAPDocument;

        res = await this._updateLastSAPUpdate(forceUpdate);
        if (res == false) {
          return;
        }

        results = await this._getSAPPlants(req);
        res = await this._performUpsertPlants(req, results);


        results = await this._getSAPBusinessPartners(req);
        addresses = await this._getSAPBusinessPartnersAddresses(req);

        res = await this._performUpsertBusinessPartners(req, results);

        SAPSalesOrders = await this._getSAPSalesOrder(req);
        //    SAPSalesOrderItems = await this._getSAPSalesOrderItems(req);
        SAPOutboundDeliveryItems = await this._getSAPOutboundDeliveryItems(req);
        res = await this._performUpsertSAPSalesOrders(req, SAPSalesOrders, addresses, SAPDocuments);

        SAPInboundDeliveries = await this._getSAPInboundDelivery(req);
        res = await this._performUpsertSAPInboundDelivery(req, SAPInboundDeliveries, addresses, SAPDocuments);

        SAPOutboundDeliveries = await this._getSAPOutboundDelivery(req);
        res = await this._performUpsertSAPOutBoundDelivery(req, SAPOutboundDeliveries, addresses, SAPDocuments, SAPOutboundDeliveryItems, SAPOutboundToSalesOrders);

        SAPFreightOrderDocumentReference = await this._getSAPFreightOrderDocumentReference(req);
        SAPFreightOrders = await this._getSAPFreightOrder(req);
        res = await this._performUpsertSAPFreightOrders(req, SAPFreightOrders, addresses, SAPDocuments, SAPFreightOrderDocumentReference, SAPSalesOrders, SAPOutboundToSalesOrders);
        SAPFreightBookingDocRef = await this._getSAPFreightBookingDocRef(req);
        SAPFreightBookings = await this._getSAPFreightBooking(req);

        res = await this._performUpsertSAPFreightBookings(req, SAPFreightBookings, addresses, SAPDocuments, SAPFreightBookingDocRef, SAPOutboundToSalesOrders, SAPOutboundDeliveries);



      } catch (error) {
        // Handle errors during API call

        console.error(error.message);
        console.log("=====>>>>ERROR >>> ");
        this._errorMessage(error.message, req, "performUpdateSAPDocuments");
        return (error.message);

      }
    }

    // update all sap documents 


    this._updateLastSAPUpdate = async function (forceUpdate) {
      const { LastSAPUpdate } = cds.entities;
      const { UPSERT, INSERT, DELETE } = cds.ql;
      var DateNow = new Date();
      var TSNow = Date.now();
      var newSAPUpdate;
      var lastDate;
      var newSAPUpdateEntries = [];

      newSAPUpdate = {
        UpdateTS: TSNow,
        UpdateDate: DateNow
      };
      newSAPUpdateEntries.push(newSAPUpdate);
      lastDate = await SELECT.from(LastSAPUpdate);
      if (lastDate.length > 0) {
        var lastSave = Number(lastDate[0].UpdateTS);

        // calculate the difference 
        var diff = (Number(TSNow) - lastSave) / 1000; // get seconds

      } else {
        await UPSERT.into(LastSAPUpdate).entries(newSAPUpdateEntries);
        return true;

      }

      // check the difference 
      if (diff > 1300 || forceUpdate == true) {
        // delete current record
        await DELETE.from(LastSAPUpdate);
        // Insert New Record
        await UPSERT.into(LastSAPUpdate).entries(newSAPUpdateEntries);
        return true;
      }
      return false;




    }
    this._getOdataUrl = function (oData) {
      //   console.log("=====>>>>BEFORE get URL: ");
      //     let lv_url1 = window.location.href;
      let lv_url = 'https://port4004-workspaces-ws-o8m4j.eu10.applicationstudio.cloud.sap/';

      // var partsArray = lv_url.split('ns.ddrmcap');
      return lv_url + 'odata/v4/waage-data/' + oData;


    }

    this._getMessage = function (req, oMessageKey) {

      //var complete_url = window.location.href;


      var navLang = navigator.language || navigator.userLanguage;
      //   var sValue = jQuery.sap.getUriParameters().get("myUriParam");
      //    console.log("=====>>>>LANGUAGE " + navLang + " ");

      //   const locale = req.locale.substring(0, req.locale.indexOf("_"));
      const locale = req.locale;

      const loc = ('./i18n/' + 'i18n_' + locale);

      const bundle = new TextBundle(loc, locale);
      return bundle.getText(oMessageKey);
    }

    this._getOutgoingDeliveries = async function (req, ProcessId) {
      const { Process, ProcessSAPDocumentOut, ProcessSAPDocumentIn, SAPDocument } = cds.entities;
      const { SELECT } = cds.ql;
      var q1;
      var q2;
      var results = [];


      // console.log(' ID : ' + ProcessId);
      // select the relevant outgoing documents 
      q1 = await SELECT.from(ProcessSAPDocumentOut).where`Process_ID=${ProcessId}`;
      for (const so of q1) {
        //     console.log(so.to_SapDocument_DocNumberID);
        q2 = await SELECT.from(SAPDocument).where`DocNumberID=${so.to_SapDocument_DocNumberID}`;
        if (q2.length > 0) {

          //    console.log(' DOC KIND' + q2[0].DocumentKindCode);

          if (q2[0].DocumentKindCode == 'OUDELIVERY') {
            results.push(q2[0]);
            //         console.log('Pushed ' + q2[0].DocumentKindCode + ' ' + results.length);
          }
        }


      }

      return results;
    }

    this._updateProcessDataScale = async function (req) {
      try {
        var ProcessId = req.params[0].ID;

        var messageString;
        var q1;
        var lv_url_scale;
        var lv_url_fse;


        q1 = await SELECT.from(Process).where`ID=${ProcessId}`

        var ProcessPlant = q1[0].processPlantID_ID;
        const l = q1.length;
        console.log(' L = ' + ProcessPlant)
        let lv_weigh1 = q1[0].WaageNummer;
        let lv_weigh2 = q1[0].WaageNummer2;

        const lv_status = await this._getProcessStatus(q1, req);
        const lv_type = await this._getProcessType(q1, req);

        if (!lv_status.startsWith("20") &&
          !lv_status.startsWith("30") &&
          !lv_status.startsWith("40")) {
          messageString = this._getMessage(req, 'INTERFACE_WRONG_STATUS');
          req.error(400, messageString);
          return null;
        }

        const lv_ProcessID = q1[0].processID;
        const lv_processTypeID = await this._getProcessType(q1, req);

        const lv_LicencePlate = q1[0].LKW_Kennzeichen;
        const lv_DriverName = q1[0].Fahrername;

        const lv_Frachtfuehrername = q1[0].Frachtfuehrername;
        const lv_Containernummer_1 = q1[0].Containernummer_1;
        const lv_Containernummer_2 = q1[0].Siegelnummer;




        const lv_WaageNummer = q1[0].WaageNummer;
        const lv_WaageNummer2 = q1[0].WaageNummer2;
        const lv_WaageScheinNr = q1[0].WaageScheinNr;
        const lv_WaageScheinDate = q1[0].WaageScheinDate;
        const lv_WaageScheinDate2 = q1[0].WaageScheinDate2;
        const lv_WaageScheinNetto = q1[0].WaageScheinNetto;
        const lv_WaageScheinNetto2 = q1[0].WaageScheinNetto2;

        //   console.log(deliveries);

        if (!lv_LicencePlate || !lv_DriverName) {
          messageString = this._getMessage(req, 'INTERFACE_NO_PARAMETERS');
          req.error(400, messageString);
          return null;
        }
        // get outgoing deliveries
        var deliveries = [];
        deliveries = await this._getOutgoingDeliveries(req, ProcessId);

        if (deliveries.length == 0) {
          messageString = this._getMessage(req, 'INTERFACE_NO_DELIVERIES');
          req.error(400, messageString);
          return null;
        }
        /*
        if (!lv_WaageScheinNr) {
          messageString = this._getMessage(req, 'INTERFACE_NO_WEIGHTSLIP');

          req.error(400, messageString);
          return null;
        }
        if (!lv_WaageScheinDate || !lv_WaageScheinDate2) {
          messageString = this._getMessage(req, 'INTERFACE_NO_DATES');
          req.error(400, messageString);
          return null;
        }
        if (!lv_WaageNummer || !lv_WaageNummer2) {
          messageString = this._getMessage(req, 'INTERFACE_NO_WEIGHTNUMBER');
          req.error(400, messageString);
          return null;
        }
        if (!lv_WaageScheinNetto || !lv_WaageScheinNetto2) {
          messageString = this._getMessage(req, 'INTERFACE_NO_WEIGHT');
          req.error(400, messageString);
          return null;
        }
          */

        for (const res of deliveries) {
          //    console.log(res.DocNumber);
          messageString = this._getMessage(req, 'INTERFACE_CALLING_WAAGE') + res.DocNumber;
          req.notify(messageString);

          let result_scale = await this._callAPI(lv_ProcessID,
            ProcessPlant,
            res.DocNumber,
            lv_LicencePlate,
            lv_DriverName,
            lv_Frachtfuehrername,

            lv_Containernummer_1,
            lv_Containernummer_2,
            //    lv_Siegelnummer,
            lv_WaageScheinNetto,
            lv_WaageScheinNetto2,
            lv_processTypeID,
            lv_status,
            req);
          messageString = this._getMessage(req, 'INTERFACE_CALLING_WAAGE_OK') + res.DocNumber + ' ' + result_scale;
          req.notify(messageString);

        }

        return;
        console.log("=====>>>>WEIGH1 : >>> " + lv_weigh1 + " WEIGH2 : >>> " + lv_weigh2);
        if (lv_weigh1 && lv_weigh2) {
          messageString = this._getMessage(req, 'WEIGHING_IS_COMPLETED');
          req.error(400, messageString);
          return null;

        }
        if (!lv_weigh1 && !lv_weigh2) {
          lv_weigh1 = 1;
          this._performUpdateScale(req, result_scale, lv_weigh1);
          messageString = this._getMessage(req, 'INTERFACE_CALLED_SCALE_I');
          req.notify(messageString);
        } else {
          if (!lv_weigh2 && lv_weigh1) {
            lv_weigh2 = 2;
            this._performUpdateScale(req, result_scale, lv_weigh2);
            messageString = this._getMessage(req, 'INTERFACE_CALLED_SCALE_II');
            req.notify(messageString);
          }
        }
        this._performInsertScale(req, result_scale);
        //     console.log("=====>>>>CALLED INSERT SCALE: >>>");




        return;

      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message + ' ' + result_scale, req, "updateProcessDataScale");
        return (error.message);

      }
    }


    this._updateProcessDataFSE = async function (req) {
      try {
        var ProcessId = req.params[0].ID;
        var messageString;
        var q1;
        var lv_url_fse;


        q1 = await SELECT.from(Process).where`ID=${ProcessId}`
        let lv_fse_date = q1[0].FSEDate;
        const lv_status = await this._getProcessStatus(q1, req);
        const lv_type = await this._getProcessType(q1, req);

        if (!lv_status.startsWith("20")) {
          messageString = this._getMessage(req, 'STATUS_MUST_BE_20');
          req.error(400, messageString);
          return null;
        }


        if (lv_type.startsWith("10") || lv_type.startsWith("20")) {
          if (lv_fse_date) {
            messageString = this._getMessage(req, 'FSE_INFO_ALREADY_EXISTS');
            req.error(400, messageString);
            return null;

          }
          const lv_LicencePlate = q1[0].LKW_Kennzeichen;
          const lv_DriverName = q1[0].Fahrername;
          let result_fse = await this._callAPI(lv_url_fse, lv_LicencePlate, lv_DriverName, req);
          lv_url_fse = this._getOdataUrl("FSEInfo");
          this._performUpdateFSE(req, result_fse);
          messageString = this._getMessage(req, 'INTERFACE_CALLED_FSE');
          req.notify(messageString);

        } else {
          messageString = this._getMessage(req, 'INTERFACE_NOT_CALLED_FSE');
          req.error(400, messageString);
        }

        return;

      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message, req, "updateProcessData");
        return (error.message);

      }
    }




    this._updateProcessStatus = async function (req) {
      var ProcessId = req.params[0].ID;
      var messageString;
      var q1;
      try {

        q1 = await SELECT.from(Process).where`ID=${ProcessId}`;
        let lv_status = this._getProcessStatus(q1, req);
        if (lv_status.startsWith("20")) {
          messageString = this._getMessage(req, 'STATUS_IS_ALREADY_20');
          req.error(400, messageString);

        } else {
          await this._performUpdateStatus(req, '20 - Frei zur Einfahrt');
          messageString = this._getMessage(req, 'STATUS_SET_TO_20');
          req.notify(messageString);

        }


      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message, req, "updateProcessStatus");
        return (error.message);

      }
    }


    this._performUpdateStatus = async function (req, oStatus) {
      try {
        console.log("=====>>>>performUpdateStatus: To status " + oStatus);
        var ProcessId = req.params[0].ID;
        console.log("=====>>>>performUpdateStatus Process ID: " + ProcessId);
        await UPDATE.entity(Process, ProcessId)
          .set({ processStatusID_ID: oStatus });
        return;

      } catch (error) {
        // Handle errors during API call<
        console.log("=====>>>>performUpdateStatus ERROR " + ProcessId + " " + oStatus + " " + error.message);
        //     console.error(error.message);
        this._errorMessage(error.message, req, "performUpdateStatus");
        return (error.message);

      }
    }

    this._performUpdateFSE = async function (req, oData) {
      try {
        var ProcessId = req.params[0].ID;
        let date = new Date();
        let timeString = this._getTime();
        let messageString = this._getMessage(req, 'BTP_UPDATE_FSE') + date.toString() + " " + timeString;

        this._infoMessage(messageString, req, "performUpdateFSE");
        await UPDATE.entity(Process, ProcessId)
          .set({ FSEDate: oData.FSEDate, FSEAlternativeMenge: oData.FSEAlternativeMenge, FSETrockenGehalt: oData.FSETrockenGehalt, FSEAGewicht: oData.FSEAGewicht });
        return;

      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message, req, "performUpdateFSE");
        return (error.message);

      }
    }


    this._performUpdateScale = async function (req, oData, o_weigh) {
      try {
        let ProcessId = req.params[0].ID;
        // 

        let dateString = this._getDate();
        let date = new Date();
        let timeString = this._getTime();
        console.log("=====>>>>UPDATE SCALE Date - ddrmcap-service: >>>" + date);
        let messageString = this._getMessage(req, 'BTP_UPDATE_SCALE') + date.toString() + " " + timeString;
        this._infoMessage(messageString, req, "performUpdateScale");
        if (o_weigh == 1) {
          await UPDATE.entity(Process, ProcessId)
            .set({
              WaageNummer: o_weigh,
              WaageScheinNr: oData.WaageScheinNr,
              WaageScheinDate: date,
              //   WaageScheinTime: timeString,
              WaageScheinBruto: oData.WaageScheinBruto,
              WaageScheinNetto: oData.WaageScheinNetto,
              WaageScheinTara: oData.WaageScheinTara
            });
          req.data.WaageScheinNr = oData.WaageScheinNr;

          req.data.WaageScheinBruto = oData.WaageScheinBruto;
          req.data.WaageScheinNetto = oData.WaageScheinNetto;
          req.data.WaageScheinTara = oData.WaageScheinTara;
        }
        if (o_weigh == 2) {
          await UPDATE.entity(Process, ProcessId)
            .set({
              WaageNummer2: o_weigh,
              WaageScheinNr2: oData.WaageScheinNr,
              WaageScheinDate2: date,
              //   WaageScheinTime: timeString,
              WaageScheinBruto2: oData.WaageScheinBruto,
              WaageScheinNetto2: oData.WaageScheinNetto,
              WaageScheinTara2: oData.WaageScheinTara
            });
          req.data.WaageScheinNr2 = oData.WaageScheinNr;
          req.data.WaageScheinBruto2 = oData.WaageScheinBruto;
          req.data.WaageScheinNetto = oData.WaageScheinNetto;
          req.data.WaageScheinTara2 = oData.WaageScheinTara;
        }

        return;
      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message, req, "performUpdateScale");
        return (error.message);

      }
    }

    this._performInsertScale = function (req, oData) {
      try {
        const { ProcessWeighDocument } = cds.entities;
        let ProcessId = req.params[0].ID;
        console.log("=====>>>>INSERT SCALE SCHEINNR: >>>" + oData.WaageScheinNr + " " + ProcessId);
        // max ID

        var { maxID } = SELECT.one`max(WeighDocumentID) as maxID`.from(ProcessWeighDocument);
        if (!maxID) {
          maxID = 0;
        }
        const newWeighDocumentID = maxID + 1;
        console.log("=====>>>>INSERT SCALE SCHEINNR: MAX ID >>>" + newWeighDocumentID);
        let date = new Date();
        const { uuid } = cds.utils;
        let lv_id = uuid(); // generates a new UUID
        const { INSERT } = cds.ql;
        const NewWeighDocument = [
          {
            ID: lv_id,
            WeighDocumentID: newWeighDocumentID,
            WaageScheinNr: oData.WaageScheinNr,
            WaageScheinDate: date,
            WaageScheinBruto: oData.WaageScheinBruto,
            WaageScheinNetto: oData.WaageScheinNetto,
            WaageScheinTara: oData.WaageScheinTara,
            Process: ProcessId


          }
        ];

        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR: ID >>>" + NewWeighDocument[0].ID);
        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR: WeighDocumentID >>>" + NewWeighDocument[0].WeighDocumentID);
        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR:  WaageScheinNr >>>" + NewWeighDocument[0].WaageScheinNr);
        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR:  WaageScheinDate >>>" + NewWeighDocument[0].WaageScheinDate);
        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR:  WaageScheinBruto >>>" + NewWeighDocument[0].WaageScheinBruto);
        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR:  WaageScheinNetto >>>" + NewWeighDocument[0].WaageScheinNetto);
        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR:  WaageScheinTara >>>" + NewWeighDocument[0].WaageScheinTara);

        console.log("=====>>>>BEFORE  INSERT SCALE SCHEINNR:  Process >>>" + NewWeighDocument[0].Process);

        const { result } = INSERT.into(ProcessWeighDocument).entries(NewWeighDocument);
        console.log("=====>>>>AFTER INSERT SCALE SCHEINNR: MAX ID >>>" + newWeighDocumentID);
        return;
      } catch (error) {
        // Handle errors during API call<
        console.error(error.message);
        this._errorMessage(error.message, req, "performInsertScale");
        return (error.message);

      }
    }

    this._getDate = function () {
      const d = new Date();
      const day = d.getDate();
      const month = d.getMonth();
      const year = d.getFullYear();
      return `${year}-${month}-${day}`;
    }

    this._getTime = function () {
      const d = new Date();
      const diff = d.getTimezoneOffset();
      //   console.log("=====>>>>diff >>>" + diff);
      const hours = d.getHours() + diff / 60; // Adjust for timezone offset
      const minutes = d.getMinutes();
      const seconds = d.getSeconds();
      return `${hours}:${minutes}:${seconds}`;
    }

    this._getProcessData = async function (oData) {
      try {

        const lv_LicencePlate = oData[0].LKW_Kennzeichen;
        const lv_DriverName = oData[0].Fahrername;
        console.log("=====>>>>DATA>>>" + lv_LicencePlate + ">>>" + lv_DriverName);
        let lv_url = this._getOdataUrl("WaageInfo");
        console.log("=====>>>>URL>>>" + lv_url);
        let result = await this._callAPI(lv_url, lv_LicencePlate, lv_DriverName, req);
        console.log(result);
        const apiURL = oURL + '(LKW_Kennzeichen = \'' + oLicencePlate + '\', Fahrername = \'' + oDriverName + '\' )';
        console.log("=====>>>>API URL>>>" + apiURL);
        const apiResponse = await axios.get(apiURL);
        return apiResponse;


      } catch (error) {
        // Handle errors during API call
        console.error(error.message);
        this._errorMessage(error.message, req, "getProcessData");
        return (error.message);

      }
    }

    this._getProcessStatus = function (oData, req) {
      try {

        //     console.log("=====>>>>getProcessStatus: >>>");
        let lv_ProcessStatusID = oData[0].processStatusID_ID;
        //      console.log("=====>>>>Status>>>" + lv_ProcessStatusID);
        return lv_ProcessStatusID;
      } catch (error) {
        // Handle errors during API call

        console.error(error.message);
        console.log("=====>>>>ERROR >>> getProcessStatus");
        this._errorMessage(error.message, req, "getProcessStatus");
        return (error.message);

      }
    }

    this._getProcessType = async function (oData, req) {
      try {
        const lv_ProcessTypeID = oData[0].processTypeID_ID;
        //      console.log("=====>>>>TYPE >>>" + lv_ProcessTypeID);

        return lv_ProcessTypeID;


      } catch (error) {
        // Handle errors during API call
        console.error(error.message);
        this._errorMessage(error.message, req, "getProcessType");
        return (error.message);
      }
    }

    this._errorMessage = function (eMessage, req, loc) {
      var messageString;
      console.error(eMessage);
      messageString = this._getMessage(req, 'BTP_ERROR') + " " + eMessage + "(" + loc + ")";
      req.error(400, messageString);

    }

    this._warningMessage = function (eMessage, req, loc) {
      var messageString;
      console.error(eMessage);
      messageString = this._getMessage(req, 'BTP_WARNING') + " " + eMessage + "(" + loc + ")";
      req.notify(400, messageString);

    }

    this._infoMessage = function (eMessage, req, loc) {
      var messageString;
      console.error(eMessage);
      messageString = this._getMessage(req, 'INFO') + " " + eMessage;
      req.notify(400, messageString);

    }


    this._callAPI = async function (
      oProcessId,
      oProcessPlant,
      oDocumentNumber,
      oLicencePlate,
      oDriverName,
      oFrachtfuehrername,
      oContainernummer_1,
      oContainernummer_2,
      //      oSiegelnummer,
      oWaageScheinNetto,
      oWaageScheinNetto2,
      oProcessTypeID,
      oStatus,
      req) {
      try {


        console.log('CALLED API ' + oStatus + ' ' + oDocumentNumber + oWaageScheinNetto + ' ' + oWaageScheinNetto2);
        var lv_status;
        var endpoint;
        var lv_WaageScheinNetto;
        var lv_WaageScheinNetto2;

        if (lv_WaageScheinNetto == null)
          lv_WaageScheinNetto = 0;
        if (lv_WaageScheinNetto2 == null)
          lv_WaageScheinNetto2 = 0;

        if (oStatus.startsWith('20'))
          endpoint = '/http/lkw-monitor/sw';
        if (oStatus.startsWith('30'))
          endpoint = '/http/lkw-monitor/ew';
        if (oStatus.startsWith('40'))
          endpoint = '/http/lkw-monitor/sz';



        // now connect
        // find the difference between the weights
        var lv_weight = Math.abs(oWaageScheinNetto2 - oWaageScheinNetto);

        var lv_weight_text = lv_weight.toString();

        //    console.log(' ENDPOINT '+ endpoint + ' '+ lv_weight);


        // connect to the rest data service


        const builder = new XMLBuilder({ ignoreAttributes: false });
        var ctournr = oDocumentNumber;
        var cclient = oProcessPlant;
        var cladingid = oProcessId;
        var cnumberplate = oLicencePlate;
        var ccardriver = oDriverName;
        var ccarname = oFrachtfuehrername;
        var cshipcont1 = oContainernummer_1;
        var cshipcont2 = oContainernummer_2;
        var cnetwg = lv_weight;
        var ctype = oProcessTypeID;
        const xmlPayload = builder.build({
          TransportShipment: {
            cclient: cclient,
            ctournr: ctournr,
            cladingid: cladingid,
            cnumberplate: cnumberplate,
            ccardriver: ccardriver,
            ccarname: ccarname,
            cshipcont1: cshipcont1,
            cshipcont2: cshipcont2,
            cnetwg: cnetwg,
            ctype: ctype
          }
        });
        console.log('PAYLOAD ' + xmlPayload);

        const externalApi = await cds.connect.to('CpiService')
        // 2. Send POST request with XML headers
        const response = await externalApi.send({
          method: 'POST',
          path: endpoint,
          data: xmlPayload,
          headers: {
            'Content-Type': 'application/xml',
            'Accept': 'application/xml'
          }
        });
        console.log('WAAGE API response ' + response);




        return response;

      } catch (error) {
        // Handle errors during API call
        console.error(error.message);
        return null;
        //    return (error.message + ('Waage API'));
        //   this._errorMessage(error.message, "callWaage API");
        req.error(500, 'An error occurred while fetching data from the Waage API.');
      }

    }

    /*
    this._callAPI = async function (oURL, oLicencePlate, oDriverName) {
      try {
//        const apiURL = oURL + '(LKW_Kennzeichen = \'' + oLicencePlate + '\', Fahrername = \'' + oDriverName + '\' )';
        //       console.log("=====>>>>API URL>>>" + apiURL);
 
  const apiKey = 'DEMO_KEY'; 
                    const startDate = '2025-06-01';
                    const endDate = '2025-06-08';
           debugger;
                    const apiURL = oURL + '(LKWKennzeichen = \'' + oLicencePlate + '\', Fahrername = \'' + oDriverName + '\' )';
                   
               //     const apiResponse = await axios.get(apiURL);
                  
                    // Build NASA API U
                  
                    const nasaURL = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${apiKey}`;
                       console.log("=====>>>>API URL>>>" + nasaURL);
                    const response = await axios.get(nasaURL);
                    
         console.log("=====>>>>API RESPONSE>>>" + response);
                    const nearEarthObjects = response.data.near_earth_objects;
                    const results = [];
        
 return;
 
 
        // temp
        const jsonReturn = {
          "WaageScheinNr": Math.floor(Math.random() * 1000000),
 
          "WaageScheinDate": new Date(),
          //      "WaageScheinTime": new Date().toLocaleTimeString(),
          "WaageScheinBruto": Math.floor(Math.random() * 10000),
          "WaageScheinNetto": Math.floor(Math.random() * 8000),
          "WaageScheinTara": Math.floor(Math.random() * 2000),
          "FSEDate": new Date(),
          "FSEAlternativeMenge": Math.floor(Math.random() * 500),
          "FSETrockenGehalt": Math.floor(Math.random() * 10),
          "FSEAGewicht": Math.floor(Math.random() * 400)
        };
        //    console.log("=====>>>>Date Call API >>>" + jsonReturn.WaageScheinDate);
        //  console.log("=====>>>>Time CALL API >>>" + jsonReturn.WaageScheinTime);
 
 
        //    console.log("=====>>>>FSA Menge >>>" + jsonReturn.FSEAlternativeMenge);
        return jsonReturn;
    //    const apiResponse = await axios.get(apiURL);
        return apiResponse;
 
        WaageScheinNr: Decimal;
        WaageScheinDate: DateTime;
        //     WaageScheinTime: Time;
        WaageScheinBruto: Decimal;
        WaageScheinNetto: Decimal;
        WaageScheinTara: Decimal;//inte
        FSEAlternativeMenge: Decimal;
        FSETrockenGehalt: Decimal;
        FSEAGewicht: Decimal;
 
      } catch (error) {
        // Handle errors during API call
        console.log("=====>>>>API Error >>>" + error.message);
        const jsonReturn = {
 
          WaageScheinNr: 1234567,
          WaageScheinBruto: 10000,
          WaageScheinNetto: 8000,
          WaageScheinTara: 2000,
          FSEAlternativeMenge: 500,
          FSETrockenGehalt: 10,
          FSEAGewicht: 400
        };
        return jsonReturn;
        return (error.message);
        req.error(500, 'An error occurred while fetching data from the ODATA API.');
      }
    }
*/
    /**
       * Fill in defaults for new Bookings when editing LKW Process.
       */



    this.before('CREATE', 'Process.drafts', async (req) => {

      debugger;
      console.log("CREATE PROCESS");
      req.data.processStatusID_ID = '20 - Frei zur Einfahrt';
    })

    this.on("UPDATE", "Process/mediaFile", async (req, next) => {
      const { MediaFile } = cds.entities;
      const { originalUrl } = req.req;

      if (originalUrl?.includes("content")) {
        const url = originalUrl;
        const imageID = req.params[1];

        const passThrough = new PassThrough();

        // Pipe the incoming stream to the PassThrough
        req.data.content.pipe(passThrough);

        // Collect chunks from the PassThrough
        const chunks = [];
        passThrough.on("data", (chunk) => {
          chunks.push(chunk);
        });

        passThrough.on("end", async () => {
          debugger;
          const content = Buffer.concat(chunks).toString("base64");
          await UPDATE.entity(MediaFile)
            .with({
              content: content,
              url: url,
            })
            .where({ ID: imageID });
        });
      } else {
        next();
      }
    });

    // Add base class's handlers. Handlers registered above go first.
    return super.init()

  }
}
module.exports = { DDRMService }