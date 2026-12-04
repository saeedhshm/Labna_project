#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(LabnaWidgetBridge, NSObject)

RCT_EXTERN_METHOD(publishFeaturedProduct:(NSDictionary *)product
                  language:(NSString *)language)

@end
