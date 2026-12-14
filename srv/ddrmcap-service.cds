using {com.jrs.lkwvor as db} from '../db/schema';


@path: 'service/ddrm'

service DDRMService @(requires: 'authenticated-user') {
    type Result : {
        message : String;
        id      : Integer;
        param1  : String;
        param2  : String;
    };

    @odata.draft.enabled
    //@odata.draft.bypass

    entity Process                      as projection on db.Process
        actions {

            action setSStatus20();
            @(Common.SideEffects: {TargetProperties: [
                'WaageNummer',
                'WaageScheinNr',
                'WaageScheinDate',
                'WaageScheinBruto',
                'WaageScheinNetto',
                'WaageScheinTara',
                'WaageNummer2',
                'WaageScheinNr2',
                'WaageScheinDate2',
                'WaageScheinBruto2',
                'WaageScheinNetto2',
                'WaageScheinTara2'
            ],

            })
            action callInterfaceScale() returns Result;
            @(Common.SideEffects: {TargetProperties: [
                'FSEDate',
                'FSEAlternativeMenge',
                'FSETrockenGehalt',
                'FSEAGewicht'
            ],

            })
            action callInterfaceFSE()   returns Result;

            @(Common.SideEffects #StatusChanged: {TargetProperties: [
                'processStatusID_ID',
                'processStatusID.description'
            ], })

            @Common.IsActionCritical: true
            action updateSAPDocuments() returns Result;

        }
    // entity Process as projection on db.Process {
    //   *,


    entity ProcessStatus                as projection on db.ProcessStatus;
    entity ProcessType                  as projection on db.ProcessType;
    entity SAPDocument                  as projection on db.SAPDocument;
    entity ProcessWeighDocument         as projection on db.ProcessWeighDocument;
    entity ProcessFSADocument           as projection on db.ProcessFSADocument;
    entity ProcessAttachments           as projection on db.ProcessAttachments;
    entity SalesOrder                   as projection on db.SalesOrder;
    entity InboundDelivery              as projection on db.InboundDelivery;
    entity OutboundDelivery             as projection on db.OutboundDelivery;
    entity OutboundDeliveryItem         as projection on db.OutboundDeliveryItem;
    entity FreightOrder                 as projection on db.FreightOrder;
    entity FreighOrderDocumentReference as projection on db.FreightOrderDocumentReference;

    entity FreightBooking               as projection on db.FreightBooking;
    entity FreightBookingDocRef               as projection on db.FreightBookingDocRef;


    entity FreightUnit                  as projection on db.FreightUnit;
    entity FreightUnitDocumentReference as projection on db.FreightUnitDocumentReference;
    //   entity FreightUnitEvent             as projection on db.FreightUnitEvent;
    entity FreightUnitItem              as projection on db.FreightUnitItem;
    entity FreightUnitItemDocRef        as projection on db.FreightUnitItemDocRef;
    entity FreightUnitStage             as projection on db.FreightUnitStage;
    entity ProcessPlant                 as projection on db.ProcessPlant;
    entity LastSapUpdate                as projection on db.LastSAPUpdate;

    entity ProcessSAPDocumentOut        as projection on db.ProcessSAPDocumentOut
        actions {
            action updateSAPDocuments() returns Result;

        //       action callSAPSalesOrderOut(SalesOrder: Decimal)       returns db.SalesOrderType;
        //       action callSAPInboundDeliveryOut()  returns InboundDelivery;
        //       action callSAPOutboundDeliveryOut() returns OutboundDelivery;
        //       action callSAPFreightOrderOut()     returns FreightOrder;
        //       action callSAPFreightBookingOut()   returns FreightBooking;
        };

    entity ProcessSAPDocumentIn         as projection on db.ProcessSAPDocumentIn
        actions {
            action updateSAPDocuments() returns Result;
        //         action callSAPSalesOrderIn()       returns SalesOrder;
        //         action callSAPInboundDeliveryIn()  returns InboundDelivery;
        //         action callSAPOutboundDeliveryIn() returns OutboundDelivery;
        //         action callSAPFreightOrderIn()     returns FreightOrder;
        //         action callSAPFreightBookingIn()   returns FreightBooking;
        };


//entity MediaFile                 as projection on db.MediaFile;
}

entity LKWMonitorInfo {
    key id                                : String;
        name                              : String;
        is_potentially_hazardous_asteroid : Boolean;
        nasa_jpl_url                      : String;
        kilometers_per_hour               : String;
};

type APIInfo {

    WaageScheinNr       : Decimal;
    WaageScheinDate     : Date;
    //      WaageScheinTime:Time;
    WaageScheinBruto    : Decimal;
    WaageScheinNetto    : Decimal;
    WaageScheinTara     : Decimal;
    FSEAlternativeMenge : Decimal;
    FSETrockenGehalt    : Decimal;
    FSEAGewicht         : Decimal;

}

annotate db.Process with {
    processTypeID @Common.ValueList: {
        $Type         : 'Common.ValueListType',
        CollectionPath: 'ProcessType',

        Parameters    : [{
            $Type            : 'Common.ValueListParameterInOut',
            LocalDataProperty: processTypeID_ID,
            ValueListProperty: 'ID',
        }

        ],
    }

}
/*
annotate db.Process with {
    processPlantID @Common.ValueList: {
        $Type         : 'Common.ValueListType',
        CollectionPath: 'ProcessPlant',

        Parameters    : [{
            $Type            : 'Common.ValueListParameterInOut',
            LocalDataProperty: processPlantID_ID,
            ValueListProperty: 'ID',
        }

        ],
    }

};
*/
